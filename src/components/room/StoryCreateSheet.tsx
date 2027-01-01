import { useState, type FormEvent } from 'react'
import type { NewStory } from '@/api/stories'
import SheetModal from '@/components/shared/SheetModal'
import { useAsyncAction } from '@/hooks/useAsyncAction'

const QUOTE_MAX = 300
const QUESTION_MAX = 200

type StoryCreateSheetProps = {
  totalPages: number
  onClose: () => void
  onSubmit: (story: NewStory) => Promise<void>
}

const inputClassName =
  'w-full rounded-2xl border-[1.5px] bg-surface-white px-4 text-m-body-l font-medium text-text-default caret-text-default outline-none placeholder:text-text-weak lg:text-w-body-l-medium lg:font-medium'

/**
 * 새로운 이야기 생성 (모바일: 바텀시트 / 웹: 가운데 모달)
 * 페이지 번호(1~총 쪽수)·책 속 문장·이야기할 내용을 모두 채워야 등록 가능
 */
function StoryCreateSheet({ totalPages, onClose, onSubmit }: StoryCreateSheetProps) {
  const [page, setPage] = useState('')
  const [quote, setQuote] = useState('')
  const [question, setQuestion] = useState('')
  const { isPending, errorMessage, run } = useAsyncAction()

  const pageNumber = Number(page)
  const isPageValid = Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= totalPages
  const hasPageError = page !== '' && !isPageValid
  const canSubmit = isPageValid && quote.trim().length > 0 && question.trim().length > 0

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    void run(
      () => onSubmit({ page: pageNumber, quote: quote.trim(), question: question.trim() }),
      onClose,
    )
  }

  return (
    <SheetModal title="새로운 이야기 생성" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="story-page"
              className="text-m-label-s text-text-secondary lg:text-w-label-s"
            >
              페이지 번호
            </label>
            <input
              id="story-page"
              name="page"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={page}
              // 숫자만 입력
              onChange={(event) => setPage(event.target.value.replace(/\D/g, ''))}
              placeholder="페이지 번호를 입력해주세요"
              aria-invalid={hasPageError}
              aria-describedby={hasPageError ? 'story-page-error' : undefined}
              className={`h-[52px] ${inputClassName} ${hasPageError ? 'border-border-error' : 'border-border-default focus:border-border-green'}`}
            />
            {hasPageError && (
              <p id="story-page-error" className="text-m-caption text-text-error lg:text-w-caption">
                1~{totalPages} 사이의 쪽수를 입력해주세요
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="story-quote"
              className="text-m-label-s text-text-secondary lg:text-w-label-s"
            >
              책 속 문장
            </label>
            <textarea
              id="story-quote"
              name="quote"
              value={quote}
              maxLength={QUOTE_MAX}
              onChange={(event) => setQuote(event.target.value)}
              placeholder="함께 이야기하고 싶은 문장을 옮겨 적어주세요"
              className={`h-[84px] resize-none py-3 ${inputClassName} border-border-default focus:border-border-green`}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="story-content"
              className="text-m-label-s text-text-secondary lg:text-w-label-s"
            >
              이야기할 내용
            </label>
            <textarea
              id="story-content"
              name="content"
              value={question}
              maxLength={QUESTION_MAX}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="예) 가장 오래 머물렀던 문장은 무엇인가요?"
              className={`h-[84px] resize-none py-3 ${inputClassName} border-border-default focus:border-border-green`}
            />
          </div>
        </div>

        {errorMessage && (
          <p role="alert" className="text-center text-m-caption text-text-error lg:text-w-caption">
            {errorMessage}
          </p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-action-white text-m-label-m text-text-secondary lg:text-w-label-m"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={!canSubmit || isPending}
            className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-action-green text-m-label-m text-text-contrast disabled:bg-action-disabled lg:text-w-label-m"
          >
            {isPending ? '등록하고 있어요' : '등록'}
          </button>
        </div>
      </form>
    </SheetModal>
  )
}

export default StoryCreateSheet
