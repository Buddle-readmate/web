import { useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import onboarding1 from '@/assets/illustrations/onboarding-1.svg'
import onboarding2 from '@/assets/illustrations/onboarding-2.svg'
import onboarding3 from '@/assets/illustrations/onboarding-3.svg'
import onboardingLogin from '@/assets/illustrations/onboarding-login.svg'
import OnboardingBrand from '@/components/onboarding/OnboardingBrand'
import OnboardingHeader from '@/components/onboarding/OnboardingHeader'
import OnboardingIntro from '@/components/onboarding/OnboardingIntro'
import OnboardingLogin from '@/components/onboarding/OnboardingLogin'
import PolicyView from '@/components/policy/PolicyView'
import { POLICIES } from '@/constants/policies'
import { usePolicyParam } from '@/hooks/usePolicyParam'
import { useAuthStore } from '@/stores/authStore'

// 그림 폭은 시안 비율 (모바일 카드 342px · 웹 왼쪽 칸 776px 기준)
const SLIDES = [
  {
    illustration: onboarding1,
    mobileWidth: 'w-[87.4%]',
    webWidth: 'w-[78.9%] max-w-[612px]',
    title: ['같은 책, 다른 생각을', '친구와 나눠요'],
    description: ['같은 페이지를 읽고', '서로의 생각을 주고받아요'],
  },
  {
    illustration: onboarding2,
    mobileWidth: 'w-[79.8%]',
    webWidth: 'w-[71.9%] max-w-[558px]',
    title: ['다 읽은 책이', '내 책장에 쌓여가요'],
    description: ['페이지 수만큼 두꺼워지는 책등,', '한 권씩 채워지는 나만의 책장'],
  },
  {
    illustration: onboarding3,
    mobileWidth: 'w-[78.7%]',
    webWidth: 'w-[71%] max-w-[551px]',
    title: ['매일 조금씩', '독서 잔디를 채워요'],
    description: ['읽은 날마다 한 칸씩 채워지고', '많이 읽은 날은 더 진해져요'],
  },
]

const LOGIN_STEP = SLIDES.length

function OnboardingPage() {
  const [searchParams] = useSearchParams()
  const isSignedUp = useAuthStore((state) => state.isSignedUp)
  const { openedPolicy, openPolicy, closePolicy } = usePolicyParam()
  // ?step=login 으로 들어오면 (회원가입에서 뒤로가기 등) 바로 로그인 화면
  // ?doc= 가 있으면 로그인 화면에서 약관을 연 상태로 새로고침한 것이므로 로그인 화면
  const [step, setStep] = useState(
    searchParams.get('step') === 'login' || openedPolicy ? LOGIN_STEP : 0,
  )
  const isLoginStep = step === LOGIN_STEP

  // 가입을 마친 뒤 뒤로가기로 다시 들어온 경우
  if (isSignedUp) return <Navigate to="/" replace />

  const goBack = () => setStep((prev) => prev - 1)
  const goNext = () => setStep((prev) => prev + 1)
  const goLogin = () => setStep(LOGIN_STEP)

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page lg:flex-row lg:gap-16 lg:p-16">
      {/* PC 왼쪽 일러스트 칸 (로그인 단계는 배경 없이 위 로고 · 아래 그림) */}
      {isLoginStep ? (
        <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:items-center">
          <div className="mt-[70px]">
            <OnboardingBrand size="web" />
          </div>
          <img
            src={onboardingLogin}
            alt=""
            width={616}
            height={374}
            className="mt-auto ml-[7%] h-auto w-[79.4%] max-w-[616px] self-start"
          />
        </div>
      ) : (
        <div className="hidden rounded-3xl bg-surface-brown lg:flex lg:flex-1 lg:items-center lg:justify-center">
          <img
            src={SLIDES[step].illustration}
            alt=""
            className={`h-auto ${SLIDES[step].webWidth}`}
          />
        </div>
      )}

      <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col lg:mx-0 lg:w-[472px] lg:max-w-none lg:flex-none lg:justify-between">
        <OnboardingHeader
          onBack={step > 0 ? goBack : undefined}
          onSkip={isLoginStep ? undefined : goLogin}
        />

        {isLoginStep ? (
          <OnboardingLogin onOpenPolicy={openPolicy} />
        ) : (
          <OnboardingIntro
            illustration={SLIDES[step].illustration}
            illustrationClassName={SLIDES[step].mobileWidth}
            title={SLIDES[step].title}
            description={SLIDES[step].description}
            total={SLIDES.length}
            current={step}
            onNext={goNext}
          />
        )}
      </div>

      {openedPolicy && <PolicyView document={POLICIES[openedPolicy]} onClose={closePolicy} />}
    </div>
  )
}

export default OnboardingPage
