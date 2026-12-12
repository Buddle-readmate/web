import icRadioOff from '@/assets/icons/ic-radio-off.svg'
import icRadioOn from '@/assets/icons/ic-radio-on.svg'
import type { NotificationSettings, ReplyNotificationScope } from '@/types/my'

const REPLY_OPTIONS: { value: ReplyNotificationScope; label: string }[] = [
  { value: 'mine', label: '내 이야기에 달린 답글만' },
  { value: 'all', label: '전체' },
]

type NotificationSettingsFieldsProps = {
  value: NotificationSettings
  onChange: (value: NotificationSettings) => void
  labelClassName: string
}

/** 프로필 편집 창 안의 알림 설정 (새 이야기 켜기/끄기 + 답글 범위) */
function NotificationSettingsFields({
  value,
  onChange,
  labelClassName,
}: NotificationSettingsFieldsProps) {
  const boxClass =
    'flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 py-3.5 lg:border-border-strong lg:p-4'
  const textClass =
    'flex-1 text-m-body-l font-medium text-text-default lg:text-w-body-m lg:font-normal'
  const subLabelClass = 'text-m-caption text-text-weak lg:text-w-caption'

  return (
    <fieldset className="flex flex-col gap-2 lg:gap-3">
      <legend className={`mb-2 lg:mb-3 ${labelClassName}`}>알림 설정</legend>

      <span id="notification-new-story" className={subLabelClass}>
        새 이야기
      </span>
      <label className={boxClass}>
        <span className={`break-keep ${textClass}`}>교환독서 방의 새 이야기 알림</span>
        <input
          type="checkbox"
          role="switch"
          aria-labelledby="notification-new-story"
          checked={value.newStory}
          onChange={(event) => onChange({ ...value, newStory: event.target.checked })}
          className="peer sr-only"
        />
        {/* 켜기/끄기 스위치 */}
        <span
          aria-hidden
          className="relative h-6 w-10 shrink-0 rounded-full bg-gray-400 transition-colors peer-checked:bg-action-green peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action-green after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surface-white after:transition-transform peer-checked:after:translate-x-4"
        />
      </label>

      <div role="radiogroup" aria-labelledby="notification-reply" className="flex flex-col gap-2">
        <span id="notification-reply" className={`mt-1 ${subLabelClass}`}>
          답글
        </span>
        {REPLY_OPTIONS.map((option) => (
          <label key={option.value} className={boxClass}>
            <input
              type="radio"
              name="notification-reply"
              value={option.value}
              checked={value.reply === option.value}
              onChange={() => onChange({ ...value, reply: option.value })}
              className="peer sr-only"
            />
            <img
              src={value.reply === option.value ? icRadioOn : icRadioOff}
              alt=""
              width={20}
              height={20}
              className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action-green"
            />
            <span className={textClass}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

export default NotificationSettingsFields
