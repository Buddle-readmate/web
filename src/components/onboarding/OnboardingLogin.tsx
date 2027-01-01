import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import onboardingLogin from '@/assets/illustrations/onboarding-login.svg'
import OnboardingBrand from '@/components/onboarding/OnboardingBrand'
import SocialLoginButton from '@/components/onboarding/SocialLoginButton'
import type { PolicyId } from '@/types/policy'
import { startSocialLogin, type SocialProvider } from '@/utils/oauth'

const LOGIN_UNAVAILABLE: Record<SocialProvider, string> = {
  google: '지금은 구글 로그인을 사용할 수 없어요. 잠시 후 다시 시도해 주세요.',
  kakao: '지금은 카카오 로그인을 사용할 수 없어요. 잠시 후 다시 시도해 주세요.',
}

type OnboardingLoginProps = {
  /** 약관 상세 열기 (페이지 이동 없이 온보딩 화면 위에 띄움) */
  onOpenPolicy: (policyId: PolicyId) => void
}

function OnboardingLogin({ onOpenPolicy }: OnboardingLoginProps) {
  const navigate = useNavigate()
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const login = (provider: SocialProvider) => {
    // 구글·카카오 화면에서 뒤로가기 했을 때 첫 슬라이드가 아니라 이 로그인 화면으로 돌아오도록 현재 기록에 표시
    navigate('/onboarding?step=login', { replace: true })
    setErrorMessage(startSocialLogin(provider) ? null : LOGIN_UNAVAILABLE[provider])
  }

  return (
    <main className="flex flex-1 flex-col lg:flex-none lg:gap-16">
      {/* 모바일: 위쪽 문구·로고, 아래쪽 일러스트 (PC는 왼쪽 큰 칸에 같은 그림) */}
      <div className="mt-9 flex justify-center lg:hidden">
        <OnboardingBrand size="mobile" />
      </div>
      <div aria-hidden className="min-h-8 flex-1 lg:hidden" />
      {/* 그림 아래 그림자가 버튼 영역 위에 살짝 걸침 */}
      <img
        src={onboardingLogin}
        alt=""
        width={299}
        height={181}
        className="relative z-10 mx-auto -mb-[49px] w-[299px] lg:hidden"
      />

      <h1 className="hidden text-w-head-l text-text-default lg:block">
        <span className="block">카카오·구글로</span>
        <span className="block">3초 만에 시작해요</span>
      </h1>

      <div className="flex w-full flex-col items-center gap-2 rounded-t-3xl bg-linear-to-b from-[#f2f2e2] to-gray-100 px-6 pt-[72px] pb-[69px] lg:rounded-none lg:bg-none lg:p-0">
        <p className="flex gap-0.5 text-caption whitespace-nowrap text-icon-secondary">
          <button type="button" onClick={() => onOpenPolicy('terms')} className="underline">
            이용약관
          </button>
          <span>및</span>
          <button type="button" onClick={() => onOpenPolicy('privacy')} className="underline">
            개인정보 처리방침
          </button>
          <span>에 동의하고 계속</span>
        </p>
        <div className="flex w-full flex-col gap-2 lg:gap-3">
          <SocialLoginButton provider="kakao" onClick={() => login('kakao')} />
          <SocialLoginButton provider="google" onClick={() => login('google')} />
        </div>
        {errorMessage && (
          <p role="alert" className="text-center text-m-caption text-text-error lg:text-w-caption">
            {errorMessage}
          </p>
        )}
      </div>
    </main>
  )
}

export default OnboardingLogin
