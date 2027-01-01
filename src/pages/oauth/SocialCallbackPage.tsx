import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '@/api/client'
import { loginWithSocial, type LoginResult } from '@/api/auth'
import NotFound from '@/components/shared/NotFound'
import { useAuthStore } from '@/stores/authStore'
import { consumeOAuthState, type SocialProvider } from '@/utils/oauth'

const LOGIN_AGAIN = '/onboarding?step=login'

const LOGIN_FAILED: Record<SocialProvider, string> = {
  google: '구글 로그인에 실패했어요. 다시 시도해 주세요.',
  kakao: '카카오 로그인에 실패했어요. 다시 시도해 주세요.',
}

// 인가 코드는 한 번만 쓸 수 있어서, 개발 모드(StrictMode)에서 effect가 두 번 돌아도 요청은 한 번만
// state까지 같은 로그인일 때만 결과를 다시 씀 (state 확인을 건너뛰지 않게)
const loginRequests = new Map<string, Promise<LoginResult>>()

function requestLogin(provider: SocialProvider, code: string, state: string | null) {
  const key = JSON.stringify([provider, code, state])
  let request = loginRequests.get(key)
  if (!request) {
    request = consumeOAuthState(provider, state)
      ? loginWithSocial(provider, code)
      : Promise.reject(new Error('잘못된 로그인 요청이에요. 처음부터 다시 시도해 주세요.'))
    loginRequests.set(key, request)
  }
  return request
}

function getErrorMessage(provider: SocialProvider, error: unknown) {
  if (error instanceof ApiError && error.code === 'AUTH_SOCIAL_LOGIN_FAILED') {
    return LOGIN_FAILED[provider]
  }
  return error instanceof Error ? error.message : '로그인하지 못했어요. 다시 시도해 주세요.'
}

type SocialCallbackPageProps = {
  provider: SocialProvider
}

/** 구글·카카오 로그인 후 돌아오는 화면: 인가 코드로 로그인하고 가입 여부에 따라 이동 */
function SocialCallbackPage({ provider }: SocialCallbackPageProps) {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const setSession = useAuthStore((state) => state.setSession)
  const code = searchParams.get('code')
  // 구글·카카오 화면에서 취소하면 code 없이 error=access_denied 로 돌아옴
  const [errorMessage, setErrorMessage] = useState(() => {
    if (code) return null
    return searchParams.get('error') === 'access_denied'
      ? '로그인을 취소했어요. 다시 시도해 주세요.'
      : LOGIN_FAILED[provider]
  })

  useEffect(() => {
    if (!code) return
    let ignore = false
    requestLogin(provider, code, searchParams.get('state'))
      .then((result) => {
        if (ignore) return
        setSession(result)
        // 처음 가입한 회원은 닉네임·프로필을 정하러 회원가입으로
        navigate(result.onboarded ? '/' : '/signup', { replace: true })
      })
      .catch((error: unknown) => {
        if (!ignore) setErrorMessage(getErrorMessage(provider, error))
      })
    return () => {
      ignore = true
    }
  }, [provider, code, searchParams, navigate, setSession])

  if (errorMessage) {
    return <NotFound message={errorMessage} to={LOGIN_AGAIN} label="다시 로그인하기" />
  }

  return (
    <main
      aria-busy="true"
      className="flex min-h-dvh items-center justify-center bg-surface-page px-6"
    >
      <p role="status" className="text-m-body-l text-text-secondary lg:text-w-body-l">
        로그인하고 있어요
      </p>
    </main>
  )
}

export default SocialCallbackPage
