import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { ApiError } from '@/api/client'
import { completeOnboarding } from '@/api/users'
import PolicyView from '@/components/policy/PolicyView'
import Button from '@/components/shared/Button'
import NicknameInput from '@/components/signup/NicknameInput'
import ProfileSelector from '@/components/signup/ProfileSelector'
import SignupHeader from '@/components/signup/SignupHeader'
import { TERMS, type TermId } from '@/components/signup/signupOptions'
import { NICKNAME_MIN, type ProfileId } from '@/constants/profile'
import StepIndicator from '@/components/signup/StepIndicator'
import StepTitle from '@/components/signup/StepTitle'
import TermsAgreement from '@/components/signup/TermsAgreement'
import { POLICIES } from '@/constants/policies'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useGoBack } from '@/hooks/useGoBack'
import { usePolicyParam } from '@/hooks/usePolicyParam'
import { useAuthStore } from '@/stores/authStore'
import { useProfileStore } from '@/stores/profileStore'
import signupCompleteCheck from '@/assets/illustrations/signup-complete-check.svg'

const STEP = { TERMS: 0, NICKNAME: 1, PROFILE: 2 } as const
const INPUT_STEP_COUNT = 3

// PC 시안의 단계별 영역 높이 (위 콘텐츠와 아래 버튼 사이 간격이 이 높이로 정해짐)
const PC_HEIGHT = ['lg:h-[480px]', 'lg:h-[480px]', 'lg:h-[800px]']

const parseStep = (value: string | null) => {
  const step = Number(value ?? STEP.TERMS)
  return Number.isInteger(step) && step >= STEP.TERMS && step <= STEP.PROFILE ? step : STEP.TERMS
}

function SignupPage() {
  const navigate = useNavigate()
  // 주소를 직접 입력해서 들어와 앱 안 이전 기록이 없으면 온보딩 로그인 화면으로
  const goBack = useGoBack('/onboarding?step=login')
  // 단계를 주소(?step=)에 남겨서 휴대폰·브라우저 뒤로가기로 이전 단계로 돌아갈 수 있게 함
  const [searchParams, setSearchParams] = useSearchParams()
  const step = parseStep(searchParams.get('step'))
  // 약관 상세는 ?doc= 로 같은 화면 위에 띄움 (페이지 이동이 없어서 체크한 약관이 유지됨)
  const { openedPolicy, openPolicy, closePolicy } = usePolicyParam()

  const isSignedUp = useAuthStore((state) => state.isSignedUp)
  const isSessionEnded = useAuthStore((state) => state.isSessionEnded)
  const setOnboarded = useAuthStore((state) => state.setOnboarded)
  const setProfile = useProfileStore((state) => state.setProfile)

  const [agreedTerms, setAgreedTerms] = useState<TermId[]>([])
  const [nickname, setNickname] = useState('')
  const [profileId, setProfileId] = useState<ProfileId | null>(null)
  // 방금 가입을 마쳤으면 완료 화면 (주소와 상관없이 보여줘서 뒤로가기로 입력 단계에 다시 못 들어감)
  const [isCompleted, setIsCompleted] = useState(false)
  const { isPending, errorMessage, run, clearError } = useAsyncAction()

  const trimmedNickname = nickname.trim()
  const isDone = [
    agreedTerms.length === TERMS.length,
    trimmedNickname.length >= NICKNAME_MIN,
    profileId !== null,
  ]
  const firstIncompleteStep = isDone.indexOf(false)

  // 가입을 마친 뒤 뒤로가기로 다시 들어온 경우
  if (isSignedUp && !isCompleted) return <Navigate to="/" replace />
  // 로그인이 만료된 경우
  if (isSessionEnded) return <Navigate to="/onboarding?step=login" replace />

  const start = () => navigate('/', { replace: true })

  if (isCompleted) {
    return (
      <div className="flex min-h-dvh flex-col bg-surface-page lg:items-center lg:justify-center">
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col lg:w-[520px] lg:max-w-none lg:flex-none">
          <main className="flex flex-1 flex-col items-center justify-center gap-8 px-6 lg:flex-none lg:gap-10">
            <div className="flex h-[102px] items-center">
              <img src={signupCompleteCheck} alt="" width={84} height={84} />
            </div>
            <div className="w-full text-center">
              <StepTitle
                title="가입이 완료되었어요!"
                description={['읽은 책을 기록하고', '나만의 책장을 채워보세요']}
              />
            </div>
          </main>
          <footer className="px-6 pt-4 pb-[52px] lg:pt-[50px]">
            <Button onClick={start}>버들 시작하기</Button>
          </footer>
        </div>
      </div>
    )
  }

  // 새로고침 등으로 앞 단계 입력값이 없는 채로 뒤 단계에 들어온 경우
  if (firstIncompleteStep !== -1 && step > firstIncompleteStep) {
    const search = firstIncompleteStep === STEP.TERMS ? '' : `?step=${firstIncompleteStep}`
    return <Navigate to={`/signup${search}`} replace />
  }

  const submit = async () => {
    if (!profileId) return
    try {
      const profile = await completeOnboarding({
        agreements: {
          ageOver14: agreedTerms.includes('age'),
          termsOfService: agreedTerms.includes('service'),
          privacyPolicy: agreedTerms.includes('privacy'),
        },
        nickname: trimmedNickname,
        profileId,
      })
      setProfile(profile)
      // 가입 완료로 바뀌는 순간 홈으로 넘어가지 않게 완료 화면 표시를 먼저 반영
      flushSync(() => setIsCompleted(true))
      setOnboarded(true)
    } catch (error) {
      // 다른 탭 등에서 이미 가입을 마친 회원은 홈으로
      if (!(error instanceof ApiError && error.code === 'USER_ALREADY_ONBOARDED')) throw error
      setOnboarded(true)
    }
  }

  const goNext = () => {
    if (step === STEP.PROFILE) {
      void run(submit)
      return
    }
    clearError()
    setSearchParams({ step: String(step + 1) })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-surface-page lg:items-center lg:pt-8">
      <div
        className={`mx-auto flex w-full max-w-[480px] flex-1 flex-col lg:w-[520px] lg:max-w-none lg:flex-none lg:justify-between ${PC_HEIGHT[step]}`}
      >
        <div className="flex flex-1 flex-col lg:flex-none">
          <SignupHeader onBack={goBack} />
          <main className="flex flex-col gap-5 px-6 pt-3">
            {step === STEP.TERMS && (
              <>
                <StepTitle title="약관에 동의해주세요" />
                <TermsAgreement
                  checked={agreedTerms}
                  onChange={setAgreedTerms}
                  onOpenPolicy={openPolicy}
                />
              </>
            )}
            {step === STEP.NICKNAME && (
              <>
                <StepTitle
                  title="닉네임을 정해주세요"
                  description={['교환독서 방에서 친구들에게', '보이는 이름이에요']}
                />
                <NicknameInput value={nickname} onChange={setNickname} />
              </>
            )}
            {step === STEP.PROFILE && (
              <>
                <StepTitle
                  title="프로필 책짹이를 골라주세요"
                  description={['마이페이지에서', '언제든 변경할 수 있어요']}
                />
                <ProfileSelector
                  nickname={trimmedNickname}
                  selected={profileId}
                  onSelect={setProfileId}
                />
              </>
            )}
          </main>
        </div>

        <footer className="flex flex-col gap-4 px-6 pt-4 pb-[52px]">
          <StepIndicator total={INPUT_STEP_COUNT} current={step} />
          {step === STEP.PROFILE && errorMessage && (
            <p
              role="alert"
              className="text-center text-m-caption text-text-error lg:text-w-caption"
            >
              {errorMessage}
            </p>
          )}
          <Button disabled={!isDone[step] || isPending} onClick={goNext}>
            {isPending ? '가입하고 있어요' : '다음'}
          </Button>
        </footer>
      </div>

      {openedPolicy && <PolicyView document={POLICIES[openedPolicy]} onClose={closePolicy} />}
    </div>
  )
}

export default SignupPage
