import type { FormEvent } from 'react'
import BookInfoFields from '@/components/book/BookInfoFields'
import ShelfModalFrame from '@/components/book/ShelfModalFrame'
import Button from '@/components/shared/Button'
import { useBookInfoInput } from '@/hooks/useBookInfoInput'

type BookInfoValue = { title: string; author: string; pageCount: number }

type EditBookModalProps = {
  initial: BookInfoValue
  onApply: (value: BookInfoValue) => void
  onClose: () => void
}

/** 책 정보 수정 모달: 지금 값이 채워진 채로 열리고, 바꾼 값이 올바를 때만 적용하기가 켜짐 */
function EditBookModal({ initial, onApply, onClose }: EditBookModalProps) {
  const bookInfo = useBookInfoInput(initial)
  const { value } = bookInfo
  const isChanged =
    value.title !== initial.title ||
    value.author !== initial.author ||
    value.pageCount !== initial.pageCount
  const canApply = bookInfo.isValid && isChanged

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (canApply) onApply(value)
  }

  return (
    <ShelfModalFrame title="책 정보 수정" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        <BookInfoFields {...bookInfo} idPrefix="edit" autoFocus />
        <Button type="submit" size="small" disabled={!canApply}>
          적용하기
        </Button>
      </form>
    </ShelfModalFrame>
  )
}

export default EditBookModal
