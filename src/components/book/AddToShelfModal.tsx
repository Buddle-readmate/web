import { useId, useState, type FormEvent } from 'react'
import icClose from '@/assets/icons/ic-close.svg'
import Button from '@/components/shared/Button'
import { READ_STATUS_OPTIONS } from '@/constants/shelf'
import { useModal } from '@/hooks/useModal'
import type { ReadStatus, ShelfBook } from '@/types/shelf'
import { getTodayKey } from '@/utils/calendar'
import DateField from './DateField'

type AddToShelfModalProps = {
  onAdd: (book: Pick<ShelfBook, 'status' | 'startDate' | 'endDate'>) => void
  onClose: () => void
}

/**
 * 내 책장에 추가 모달
 * - 독서 상태(읽고 싶은 / 읽는 중 / 완독)를 골라야 추가하기 버튼이 켜짐
 * - 읽는 중·완독을 고르면 읽기 시작한 날짜·완독한 날짜 입력칸이 나옴 (기본값 오늘)
 */
function AddToShelfModal({ onAdd, onClose }: AddToShelfModalProps) {
  const titleId = useId()
  const { dialogRef, trapFocus } = useModal(onClose)
  const today = getTodayKey()
  const [status, setStatus] = useState<ReadStatus | null>(null)
  const [startDate, setStartDate] = useState(today)
  const [endDate, setEndDate] = useState(today)

  // TODO: 시안은 '읽는 중'에서도 완독한 날짜 칸을 보여줌. 읽고 싶은은 시안이 없어 날짜 칸 없이 둠 (디자인 확인 필요)
  const hasDates = status === 'reading' || status === 'done'

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!status) return
    onAdd(hasDates ? { status, startDate, endDate } : { status })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dim px-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onKeyDown={trapFocus}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[calc(100dvh-48px)] w-full max-w-[520px] flex-col gap-6 overflow-y-auto rounded-3xl bg-surface-page p-8 shadow-strong outline-none"
      >
        <header className="flex items-start justify-between">
          <h2 id={titleId} className="text-w-head-m text-text-default">
            내 책장에 추가
          </h2>
          <button type="button" aria-label="닫기" onClick={onClose}>
            <img src={icClose} alt="" className="size-7" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-5">
            <fieldset className="grid grid-cols-3 gap-3">
              <legend className="sr-only">독서 상태</legend>
              {READ_STATUS_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className="flex cursor-pointer flex-col items-center justify-end gap-2 overflow-hidden rounded-2xl bg-surface-gray-light pt-4 pb-4 lg:aspect-square lg:pt-7 has-[:checked]:bg-surface-green has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-border-green"
                >
                  <input
                    type="radio"
                    name="read-status"
                    value={option.value}
                    checked={status === option.value}
                    onChange={() => setStatus(option.value)}
                    className="sr-only"
                  />
                  {/* TODO: 상태별 그림 시안이 아직 회색 자리표시라 같은 크기의 빈 칸으로 둠 */}
                  <span aria-hidden className="size-10 shrink-0 bg-surface-gray lg:size-16" />
                  <span className="text-w-label-m text-text-secondary">{option.label}</span>
                </label>
              ))}
            </fieldset>

            {hasDates && (
              <div className="flex gap-3">
                <DateField
                  label="읽기 시작한 날짜"
                  value={startDate}
                  max={endDate}
                  onChange={setStartDate}
                />
                <DateField
                  label="완독한 날짜"
                  value={endDate}
                  min={startDate}
                  max={today}
                  onChange={setEndDate}
                />
              </div>
            )}
          </div>

          <Button type="submit" disabled={!status}>
            추가하기
          </Button>
        </form>
      </div>
    </div>
  )
}

export default AddToShelfModal
