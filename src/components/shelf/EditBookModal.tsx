import type { FormEvent } from 'react'
import BookInfoFields from '@/components/book/BookInfoFields'
import ShelfModalFrame from '@/components/book/ShelfModalFrame'
import Button from '@/components/shared/Button'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useBookInfoInput } from '@/hooks/useBookInfoInput'

type BookInfoValue = { title: string; author: string; pageCount: number }

type EditBookModalProps = {
  initial: BookInfoValue
  /** 검색해서 담은 책은 총 페이지 수만 바꿀 수 있음 */
  pagesOnly: boolean
  onApply: (value: BookInfoValue) => Promise<void>
  onClose: () => void
}

/** 책 정보 수정 모달: 지금 값이 채워진 채로 열리고, 바꾼 값이 올바를 때만 적용하기가 켜짐 */
function EditBookModal({ initial, pagesOnly, onApply, onClose }: EditBookModalProps) {
  const bookInfo = useBookInfoInput(initial)
  const { isPending, errorMessage, run } = useAsyncAction()
  const { value } = bookInfo
  const isChanged =
    value.title !== initial.title ||
    value.author !== initial.author ||
    value.pageCount !== initial.pageCount
  const canApply = bookInfo.isValid && isChanged

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (canApply) void run(() => onApply(value), onClose)
  }

  return (
    <ShelfModalFrame
      title="책 정보 수정"
      onClose={onClose}
      isPending={isPending}
      errorMessage={errorMessage}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        <BookInfoFields {...bookInfo} idPrefix="edit" pagesOnly={pagesOnly} autoFocus />
        <Button type="submit" size="small" disabled={!canApply || isPending} aria-busy={isPending}>
          {isPending ? '적용하는 중…' : '적용하기'}
        </Button>
      </form>
    </ShelfModalFrame>
  )
}

export default EditBookModal
