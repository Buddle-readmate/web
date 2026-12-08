import { useState, type FormEvent } from 'react'
import Button from '@/components/shared/Button'
import StepIndicator from '@/components/signup/StepIndicator'
import type { ShelfBook } from '@/types/shelf'
import { onlyDigits, ROOM_PAGES_MAX } from '@/utils/room'
import { useReadingInfo } from '@/hooks/useReadingInfo'
import ReadStatusFields from './ReadStatusFields'
import ShelfModalFrame from './ShelfModalFrame'

type DirectAddModalProps = {
  onAdd: (book: Omit<ShelfBook, 'id' | 'addedAt'>) => void
  onClose: () => void
}

const inputClassName =
  'h-[52px] w-full rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 text-w-body-l font-medium text-text-default caret-text-default outline-none placeholder:text-text-weak focus:border-border-green'
const subButtonClassName =
  'flex h-14 flex-1 items-center justify-center rounded-2xl bg-action-white text-w-label-l text-text-secondary'

/**
 * 책 직접 추가 모달 (검색 결과가 없을 때)
 * 1단계: 책 제목·저자 이름·총 페이지 수를 모두 입력해야 다음
 * 2단계: 독서 상태를 골라야 확인
 */
function DirectAddModal({ onAdd, onClose }: DirectAddModalProps) {
  const [step, setStep] = useState<0 | 1>(0)
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [pages, setPages] = useState('')
  const reading = useReadingInfo()

  const pageCount = Number(pages)
  const isInfoValid =
    title.trim() !== '' && author.trim() !== '' && pageCount > 0 && pageCount <= ROOM_PAGES_MAX

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (step === 0) {
      if (isInfoValid) setStep(1)
      return
    }
    if (reading.info)
      onAdd({ title: title.trim(), author: author.trim(), pageCount, ...reading.info })
  }

  const fields = [
    {
      id: 'direct-title',
      label: '책 제목',
      placeholder: '책 제목을 입력해주세요',
      value: title,
      onChange: setTitle,
    },
    {
      id: 'direct-author',
      label: '저자 이름',
      placeholder: '저자 이름을 입력해주세요',
      value: author,
      onChange: setAuthor,
    },
    {
      id: 'direct-pages',
      label: '총 페이지 수',
      placeholder: '총 페이지 수를 입력해주세요',
      value: pages,
      onChange: (value: string) =>
        setPages(onlyDigits(value).slice(0, String(ROOM_PAGES_MAX).length)),
    },
  ]

  return (
    <ShelfModalFrame title="책 직접 추가하기" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {step === 0 ? (
          <div className="flex flex-col gap-5">
            {fields.map((field, index) => (
              <div key={field.id} className="flex flex-col gap-1">
                <label htmlFor={field.id} className="text-w-label-s text-text-secondary">
                  {field.label}
                </label>
                <input
                  id={field.id}
                  autoComplete="off"
                  autoFocus={index === 0}
                  inputMode={field.id === 'direct-pages' ? 'numeric' : undefined}
                  value={field.value}
                  onChange={(event) => field.onChange(event.target.value)}
                  placeholder={field.placeholder}
                  className={inputClassName}
                />
              </div>
            ))}
          </div>
        ) : (
          <ReadStatusFields {...reading} />
        )}

        <div className="flex flex-col gap-4">
          <StepIndicator total={2} current={step} />
          <div className="flex gap-3">
            <button type="button" onClick={onClose} className={subButtonClassName}>
              취소
            </button>
            <Button
              type="submit"
              disabled={step === 0 ? !isInfoValid : !reading.info}
              className="flex-1"
            >
              {step === 0 ? '다음' : '확인'}
            </Button>
          </div>
        </div>
      </form>
    </ShelfModalFrame>
  )
}

export default DirectAddModal
