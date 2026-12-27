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
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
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
      useAuthStore.getState().setAccessToken(accessToken)
      return accessToken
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
  try {
    return await send<T>(path, options)
  } catch (error) {
    const isPublic = PUBLIC_PATHS.some((publicPath) => path.startsWith(publicPath))
    if (!(error instanceof ApiError) || error.status !== 401 || isPublic) throw error

    try {
      await reissueAccessToken()
    } catch (reissueError) {
      // 재발급도 401이면 로그인이 끝난 것이므로 다시 로그인하게 함 (연결 실패·서버 오류면 로그인 유지)
      if (reissueError instanceof ApiError && reissueError.status === 401) {
        useAuthStore.getState().clearSession()
        window.location.assign('/onboarding?step=login')
      }
      throw reissueError
    }
    return send<T>(path, options)
  }
}
