export type SocialProvider = 'google' | 'kakao'

const PROVIDERS = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    clientId: import.meta.env.VITE_GOOGLE_CLIENT_ID,
    params: { scope: 'openid' },
  },
  kakao: {
    authUrl: 'https://kauth.kakao.com/oauth/authorize',
    clientId: import.meta.env.VITE_KAKAO_CLIENT_ID,
    params: {},
  },
}

const STATE_KEY = 'buddle-oauth-state'

/** 백엔드에 등록된 콜백 주소 (개발: http://localhost:3000/oauth/{google|kakao}/callback) */
export const getRedirectUri = (provider: SocialProvider) =>
  `${window.location.origin}/oauth/${provider}/callback`

/**
 * 구글·카카오 로그인 화면으로 이동. 돌아왔을 때 다른 사이트가 보낸 요청이 아닌지 확인하려고 state를 남김
 * @returns 클라이언트 ID 환경변수가 없으면 이동하지 않고 false
 */
export function startSocialLogin(provider: SocialProvider) {
  const { authUrl, clientId, params: extraParams } = PROVIDERS[provider]
  if (!clientId) return false
  const state = crypto.randomUUID()
  sessionStorage.setItem(STATE_KEY, `${provider}:${state}`)
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: getRedirectUri(provider),
    response_type: 'code',
    state,
    ...extraParams,
  })
  window.location.assign(`${authUrl}?${params}`)
  return true
}

/** 콜백의 제공자·state가 로그인 시작 때 남긴 값과 같은지 (맞으면 지워서 한 번만 쓰게 함) */
export function consumeOAuthState(provider: SocialProvider, state: string | null) {
  if (!state || sessionStorage.getItem(STATE_KEY) !== `${provider}:${state}`) return false
  sessionStorage.removeItem(STATE_KEY)
  return true
}
