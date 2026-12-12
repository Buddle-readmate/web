import { useState } from 'react'
import icRadioOff from '@/assets/icons/ic-radio-off.svg'
import icRadioOn from '@/assets/icons/ic-radio-on.svg'
import Button from '@/components/shared/Button'
import SheetModal from '@/components/shared/SheetModal'
import type { NotificationSettings, ReplyNotificationScope } from '@/types/my'

const REPLY_OPTIONS: { value: ReplyNotificationScope; label: string }[] = [
  { value: 'mine', label: '내 이야기에 달린 답글만' },
  { value: 'all', label: '전체' },
]

type NotificationSettingsSheetProps = {
  settings: NotificationSettings
  onSave: (settings: NotificationSettings) => void
  onClose: () => void
}

/** 알림 설정 (독서 목표·프로필 편집과 같은 창: 모바일 바텀시트 / 웹 가운데 모달) */
function NotificationSettingsSheet({ settings, onSave, onClose }: NotificationSettingsSheetProps) {
  const [newStory, setNewStory] = useState(settings.newStory)
  const [reply, setReply] = useState(settings.reply)

  const handleSave = () => onSave({ newStory, reply })

  const labelClass = 'text-m-label-s text-text-secondary lg:text-w-label-s'
  const boxClass =
    'flex items-center gap-3 rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 py-3.5 lg:border-border-strong lg:p-4'
  const optionTextClass =
    'flex-1 text-m-body-l font-medium text-text-default lg:text-w-body-m lg:font-normal'

  return (
    <SheetModal
      title="알림 설정"
      description={
        <>
          받고 싶은 알림을 골라요<span className="hidden lg:inline">.</span>
        </>
      }
      onClose={onClose}
    >
      <div className="flex flex-col gap-2 lg:gap-3">
        <span id="notification-new-story" className={labelClass}>
          새 이야기
        </span>
        <label className={`${boxClass} cursor-pointer`}>
          <span className={optionTextClass}>교환독서 방에 새 이야기가 올라오면 알림</span>
          <input
            type="checkbox"
            role="switch"
            aria-labelledby="notification-new-story"
            checked={newStory}
            onChange={(event) => setNewStory(event.target.checked)}
            className="peer sr-only"
          />
          {/* 켜기/끄기 스위치 */}
          <span
            aria-hidden
            className="relative h-6 w-10 shrink-0 rounded-full bg-gray-400 transition-colors peer-checked:bg-action-green peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action-green after:absolute after:top-0.5 after:left-0.5 after:size-5 after:rounded-full after:bg-surface-white after:transition-transform peer-checked:after:translate-x-4"
          />
        </label>
      </div>

      <fieldset className="flex flex-col gap-2 lg:gap-3">
        <legend className={`mb-2 lg:mb-3 ${labelClass}`}>답글</legend>
        {REPLY_OPTIONS.map((option) => (
          <label key={option.value} className={`${boxClass} cursor-pointer`}>
            <input
              type="radio"
              name="notification-reply"
              value={option.value}
              checked={reply === option.value}
              onChange={() => setReply(option.value)}
              className="peer sr-only"
            />
            <img
              src={reply === option.value ? icRadioOn : icRadioOff}
              alt=""
              width={20}
              height={20}
              className="rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-action-green"
            />
            <span className={optionTextClass}>{option.label}</span>
          </label>
        ))}
      </fieldset>

      {/* 모바일: 저장하기 / 웹: 오른쪽에 취소·저장하기 (프로필 편집과 같은 버튼) */}
      <div className="flex flex-col items-center gap-4 lg:flex-row lg:justify-end lg:pt-3">
        <Button onClick={handleSave} className="lg:hidden">
          저장하기
        </Button>
        <div className="hidden gap-3 lg:flex">
          <button
            type="button"
            onClick={onClose}
            className="rounded-2xl border-[1.5px] border-border-strong bg-surface-white px-6 py-3.5 text-w-label-s text-text-default"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-2xl bg-action-green px-6 py-3.5 text-w-label-s text-text-contrast"
          >
            저장하기
          </button>
        </div>
      </div>
    </SheetModal>
  )
}

export default NotificationSettingsSheet
