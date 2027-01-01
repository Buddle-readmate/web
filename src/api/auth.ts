import { apiRequest } from '@/api/client'
import { getRedirectUri, type SocialProvider } from '@/utils/oauth'

export type LoginResult = {
  accessToken: string
  /** false면 닉네임·프로필을 아직 안 정한 회원 (회원가입 화면으로) */
  onboarded: boolean
}

/** 구글·카카오에서 받은 인가 코드로 로그인 (처음이면 자동 가입). Refresh Token은 쿠키로 옴 */
export function loginWithSocial(provider: SocialProvider, code: string) {
  return apiRequest<LoginResult>(`/auth/login/${provider}`, {
    method: 'POST',
    // 인가 코드를 받을 때 쓴 콜백 주소와 같아야 함 (안 보내면 서버가 기본 주소로 처리)
    body: { code, redirectUri: getRedirectUri(provider) },
  })
}

export function logout() {
  return apiRequest<null>('/auth/logout', { method: 'POST' })
}

export function withdraw() {
  return apiRequest<null>('/auth/withdraw', { method: 'DELETE' })
}
