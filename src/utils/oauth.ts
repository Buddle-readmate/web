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
const getRedirectUri = (provider: SocialProvider) =>
  `${window.location.origin}/oauth/${provider}/callback`

/** 구글·카카오 로그인 화면으로 이동. 돌아왔을 때 다른 사이트가 보낸 요청이 아닌지 확인하려고 state를 남김 */
export function startSocialLogin(provider: SocialProvider) {
  const { authUrl, clientId, params: extraParams } = PROVIDERS[provider]
  const state = crypto.randomUUID()
  sessionStorage.setItem(STATE_KEY, state)
  const params = new URLSearchParams({
    client_id: clientId ?? '',
    redirect_uri: getRedirectUri(provider),
    response_type: 'code',
    state,
    ...extraParams,
  })
  window.location.assign(`${authUrl}?${params}`)
}

/** 콜백으로 돌아온 state가 로그인 시작 때 남긴 값과 같은지 (한 번 확인하면 지움) */
export function consumeOAuthState(state: string | null) {
  const saved = sessionStorage.getItem(STATE_KEY)
  sessionStorage.removeItem(STATE_KEY)
  return Boolean(state) && state === saved
}
