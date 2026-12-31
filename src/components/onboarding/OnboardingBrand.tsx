import logoBuddleLarge from '@/assets/icons/logo-buddle-large.svg'

type OnboardingBrandProps = {
  /** 모바일은 로그인 화면 위쪽, 웹은 왼쪽 큰 칸 위쪽 (글씨·로고 크기가 다름) */
  size: 'mobile' | 'web'
}

/** 로그인 화면 '멀리서도 함께하는 교환독서' 문구 + 버들 로고 */
function OnboardingBrand({ size }: OnboardingBrandProps) {
  const isWeb = size === 'web'
  return (
    <div className="flex flex-col items-center gap-4">
      <p
        className={
          isWeb
            ? 'text-[24px]/[42px] font-semibold tracking-[-0.5px] text-brown-800'
            : 'text-m-body-l font-semibold text-brown-800'
        }
      >
        멀리서도 함께하는 교환독서
      </p>
      <img src={logoBuddleLarge} alt="버들" width={isWeb ? 280 : 196} height={isWeb ? 68 : 48} />
    </div>
  )
}

export default OnboardingBrand
