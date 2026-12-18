import icRight from '@/assets/icons/ic-right.svg'

type SettingsListProps = {
  onSettingsClick: () => void
  /** 웹만: 설정 아래 로그아웃 (모바일은 앱 설정 화면 안에 있음) */
  onLogout?: () => void
  className?: string
}

/** 마이페이지 설정 목록 (모바일: '앱 설정' 카드 한 줄 / 웹: 프로필 카드 아래 '설정' · '로그아웃') */
function SettingsList({ onSettingsClick, onLogout, className = '' }: SettingsListProps) {
  const rows = [
    {
      label: (
        <>
          <span className="lg:hidden">앱 설정</span>
          <span className="hidden lg:inline">설정</span>
        </>
      ),
      key: 'settings',
      value: '프로필 · 알림',
      onClick: onSettingsClick,
      weak: false,
    },
    ...(onLogout
      ? [{ label: '로그아웃', key: 'logout', value: '', onClick: onLogout, weak: true }]
      : []),
  ]

  return (
    <ul className={className}>
      {rows.map(({ label, key, value, onClick, weak }) => (
        <li key={key} className="lg:border-t-[1.5px] lg:border-border-strong">
          <button
            type="button"
            onClick={onClick}
            className="flex w-full items-center justify-between py-4"
          >
            <span
              className={`text-m-body-m font-semibold lg:text-w-label-s ${weak ? 'text-text-weak' : 'text-text-default'}`}
            >
              {label}
            </span>
            <span className="flex items-center gap-1 text-m-caption text-text-weak lg:text-w-caption min-[80rem]:text-caption">
              {value}
              <img src={icRight} alt="" className="size-4" />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default SettingsList
