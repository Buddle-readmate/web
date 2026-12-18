import { useId, useState, type FormEvent } from 'react'
import { shelfInputClassName } from '@/components/book/BookInfoFields'
import ShelfModalFrame from '@/components/book/ShelfModalFrame'
import { SubButton } from '@/components/book/ShelfModalButtons'
import Button from '@/components/shared/Button'
import { onlyDigits } from '@/utils/room'

type PageRecordModalProps = {
  /** 이어서 읽을 첫 쪽 (지금까지 읽은 쪽 + 1) */
  startPage: number
  pageCount: number
  onSave: (record: { startPage: number; endPage: number; memo: string }) => void
  onClose: () => void
}

/** 쪽수 입력칸 (오른쪽에 '쪽') */
function PageInput({
  id,
  label,
  value,
  onChange,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
}) {
  return (
    <div className="relative flex-1">
      <input
        id={id}
        aria-label={label}
        inputMode="numeric"
        autoComplete="off"
        value={value}
        placeholder="0"
        onChange={(event) => onChange(onlyDigits(event.target.value).slice(0, 4))}
        className={`${shelfInputClassName} pr-10`}
      />
      <span
        aria-hidden
        className="absolute top-1/2 right-4 -translate-y-1/2 text-w-label-s text-text-secondary"
      >
        쪽
      </span>
    </div>
  )
}

/**
 * 독서 기록 모달 (오늘 읽은 페이지 기록)
 * 읽은 페이지 시작~끝을 바르게 넣어야 저장 (1 ≤ 시작 ≤ 끝 ≤ 총 쪽수), 한 줄 메모는 선택
 */
function PageRecordModal({ startPage, pageCount, onSave, onClose }: PageRecordModalProps) {
  const id = useId()
  const [start, setStart] = useState(String(Math.min(startPage, pageCount)))
  const [end, setEnd] = useState('')
  const [memo, setMemo] = useState('')
  const startNumber = Number(start)
  const endNumber = Number(end)
  // TODO: 잘못 입력했을 때 안내 문구는 시안이 없어 저장 버튼만 막음
  const canSave =
    start !== '' &&
    end !== '' &&
    startNumber >= 1 &&
    endNumber >= startNumber &&
    endNumber <= pageCount

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (canSave) onSave({ startPage: startNumber, endPage: endNumber, memo: memo.trim() })
  }

  return (
    <ShelfModalFrame title="독서 기록" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <fieldset className="flex flex-col gap-1">
            <legend className="mb-1 text-w-label-s text-text-secondary">읽은 페이지</legend>
            <div className="flex items-center gap-1">
              <PageInput id={`${id}-start`} label="시작 쪽" value={start} onChange={setStart} />
              <span aria-hidden className="text-w-label-s text-text-secondary">
                ~
              </span>
              <PageInput id={`${id}-end`} label="끝 쪽" value={end} onChange={setEnd} />
            </div>
          </fieldset>
          <div className="flex flex-col gap-1">
            <label htmlFor={`${id}-memo`} className="text-w-label-s text-text-secondary">
              한 줄 메모
            </label>
            <textarea
              id={`${id}-memo`}
              value={memo}
              onChange={(event) => setMemo(event.target.value)}
              placeholder="인상 깊은 문장이나 생각을 자유롭게 적어보세요"
              className="h-[100px] w-full resize-none rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 py-3 text-w-body-l-medium font-medium text-text-default caret-text-default outline-none placeholder:text-text-weak focus:border-border-green"
            />
          </div>
        </div>
        <div className="flex gap-3">
          <SubButton onClick={onClose}>취소</SubButton>
          <Button type="submit" disabled={!canSave} className="flex-1">
            저장
          </Button>
        </div>
      </form>
    </ShelfModalFrame>
  )
}

export default PageRecordModal
