import { useAuthStore } from '@/stores/authStore'

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

/** 백엔드 공통 응답 형식 */
type ApiResponse<T> = {
  statusCode: number
  timestamp: string
  path: string
  message: string
  data: T
  error: string | null
}

/** 백엔드가 실패 응답을 줬을 때 (code: 'AUTH_SOCIAL_LOGIN_FAILED' 같은 에러 코드) */
export class ApiError extends Error {
  status: number
  code: string | null

  constructor(status: number, code: string | null, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
}

async function send<T>(path: string, { method = 'GET', body }: RequestOptions): Promise<T> {
  const accessToken = useAuthStore.getState().accessToken
  let response: Response
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      // Refresh Token 쿠키를 주고받으려면 필요
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(0, null, '서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.')
  }

  const json = (await response.json().catch(() => null)) as ApiResponse<T> | null
  if (!response.ok || !json) {
    throw new ApiError(
      response.status,
      json?.error ?? null,
      json?.message ?? '요청을 처리하지 못했어요. 잠시 후 다시 시도해 주세요.',
    )
  }
  return json.data
}

/** Access Token의 회원 번호 (읽을 수 없으면 null) */
function getTokenUserId(token: string): string | null {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return (JSON.parse(atob(payload)) as { sub?: string }).sub ?? null
  } catch {
    return null
  }
}

const isSameUser = (a: string, b: string) => getTokenUserId(a) === getTokenUserId(b)

// Refresh Token은 한 번 쓰면 폐기되므로, 여러 요청이 동시에 401을 받아도 재발급은 한 번만
let reissuePromise: Promise<string> | null = null

// 쿠키는 모든 탭이 같이 쓰므로, 다른 탭이 재발급 중이면 끝난 뒤 새 쿠키로 요청
function sendReissue() {
  const request = () => send<{ accessToken: string }>('/auth/reissue', { method: 'POST' })
  // https나 localhost가 아니면 locks가 없음
  return 'locks' in navigator ? navigator.locks.request('buddle-reissue', request) : request()
}

export function reissueAccessToken() {
  reissuePromise ??= sendReissue()
    .then(({ accessToken }) => {
      const { accessToken: previous, clearSession, setAccessToken } = useAuthStore.getState()
      // 다른 탭에서 다른 계정으로 로그인했으면 이전 계정 정보를 비움 (RequireAuth가 새 계정의 프로필부터 다시 불러옴)
      if (previous && !isSameUser(previous, accessToken)) clearSession()
      setAccessToken(accessToken)
      return accessToken
    })
    .catch((error: unknown) => {
      // 401이면 로그인이 끝난 것이므로 정리 (RequireAuth가 로그인 화면으로 보냄). 연결 실패·서버 오류면 로그인 유지
      if (error instanceof ApiError && error.status === 401) useAuthStore.getState().clearSession()
      throw error
    })
    .finally(() => {
      reissuePromise = null
    })
  return reissuePromise
}

// 토큰 없이 부르는 인증 API (401이어도 재발급하지 않음)
const PUBLIC_PATHS = ['/auth/login/', '/auth/reissue']

/** 백엔드 API 요청. Access Token이 만료(401)되면 재발급 후 한 번 더 요청 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const sentToken = useAuthStore.getState().accessToken
  try {
    return await send<T>(path, options)
  } catch (error) {
    const isPublic = PUBLIC_PATHS.some((publicPath) => path.startsWith(publicPath))
    if (!(error instanceof ApiError) || error.status !== 401 || isPublic) throw error

    const newToken = await reissueAccessToken()
    // 이전 계정 화면에서 누른 저장·탈퇴 등이 새 계정에 적용되지 않게 다시 보내지 않음
    if (sentToken && !isSameUser(sentToken, newToken)) {
      throw new ApiError(
        0,
        'ACCOUNT_CHANGED',
        '다른 계정으로 로그인되어 있어요. 다시 시도해 주세요.',
      )
    }
    return send<T>(path, options)
  }
}
