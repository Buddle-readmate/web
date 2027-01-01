import type { NotificationSettings } from '@/types/my'

const FIELDS: { key: keyof NotificationSettings; title: string; label: string }[] = [
  { key: 'newStory', title: '새 이야기', label: '교환독서 방의 새 이야기 알림' },
  { key: 'reply', title: '답글', label: '내 기록·댓글에 달린 답글 알림' },
]

type NotificationSettingsFieldsProps = {
  value: NotificationSettings
  onChange: (value: NotificationSettings) => void
  labelClassName: string
}

/** 앱 설정 안의 알림 설정 (새 이야기 · 답글 켜기/끄기) */
function NotificationSettingsFields({
  value,
  onChange,
  labelClassName,
}: NotificationSettingsFieldsProps) {
  return (
    <fieldset className="flex flex-col gap-2 lg:gap-3">
      <legend className={`mb-2 lg:mb-3 ${labelClassName}`}>알림 설정</legend>

      {FIELDS.map(({ key, title, label }) => (
        <div key={key} className="flex flex-col gap-2 lg:gap-3">
          <span
            id={`notification-${key}`}
            className="text-m-caption text-text-weak lg:text-w-caption"
          >
            {title}
          </span>
          <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 py-3.5 lg:border-border-strong lg:p-4">
            <span className="flex-1 text-m-body-l font-medium break-keep text-text-default lg:text-w-body-m lg:font-normal">
              {label}
            </span>
            <input
              type="checkbox"
              role="switch"
              aria-labelledby={`notification-${key}`}
              checked={value[key]}
              onChange={(event) => onChange({ ...value, [key]: event.target.checked })}
              className="peer sr-only"
            />
            {/* 켜기/끄기 스위치 */}
            <span
              aria-hidden
              className="relative h-6 w-10 shrink-0 rounded-full bg-gray-400 transition-colors peer-checked:bg-action-green peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action-green after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surface-white after:transition-transform peer-checked:after:translate-x-4"
            />
          </label>
        </div>
      ))}
    </fieldset>
  )
}

export default NotificationSettingsFields
