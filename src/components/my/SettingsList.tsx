import icRight from '@/assets/icons/ic-right.svg'

type SettingsListProps = {
  /** 알림 설정 줄 오른쪽에 보일 현재 설정 요약 */
  notificationSummary: string
  onNotificationClick: () => void
  yearlyGoal: number
  onGoalClick: () => void
  onLogout: () => void
  className?: string
}

/** 알림 설정 · 독서 목표 · 로그아웃 (모바일: 둥근 카드 / 웹: 프로필 카드 아래 목록) */
function SettingsList({
  notificationSummary,
  onNotificationClick,
  yearlyGoal,
  onGoalClick,
  onLogout,
  className = '',
}: SettingsListProps) {
  const rows = [
    { label: '알림 설정', value: notificationSummary, onClick: onNotificationClick, weak: false },
    { label: '독서 목표', value: `연 ${yearlyGoal}권`, onClick: onGoalClick, weak: false },
    { label: '로그아웃', value: '', onClick: onLogout, weak: true },
  ]

  return (
    <ul className={className}>
      {rows.map(({ label, value, onClick, weak }, index) => (
        <li
          key={label}
          className={
            index > 0
              ? 'border-t-[1.5px] border-border-strong'
              : 'lg:border-t-[1.5px] lg:border-border-strong'
          }
        >
          <button
            type="button"
            onClick={onClick}
            className="flex w-full items-center justify-between py-4"
          >
            <span
              className={`text-m-label-s font-semibold lg:text-w-label-s ${weak ? 'text-text-weak' : 'text-text-default'}`}
            >
              {label}
            </span>
            <span className="flex items-center gap-1 text-m-caption text-text-weak lg:text-w-caption">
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
