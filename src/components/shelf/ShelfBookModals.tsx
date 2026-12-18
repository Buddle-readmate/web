import ConfirmDialog from '@/components/room/ConfirmDialog'
import { useShelfStore } from '@/stores/shelfStore'
import type { ReadingInfo, ShelfBook, ShelfBookAction } from '@/types/shelf'
import ChangeStatusModal from './ChangeStatusModal'
import EditBookModal from './EditBookModal'
import PageRecordModal from './PageRecordModal'

type ShelfBookModalsProps = {
  book: ShelfBook
  action: ShelfBookAction
  onClose: () => void
  /** 삭제한 뒤 할 일 (책장 상세: 책장으로 이동) */
  onDeleted?: () => void
}

/** 책 한 권에 대한 모달 (독서 기록 · 독서 상태 변경 · 책 정보 수정 · 삭제 확인). 책장 상세와 책장 메뉴에서 같이 씀 */
function ShelfBookModals({ book, action, onClose, onDeleted }: ShelfBookModalsProps) {
  const updateBook = useShelfStore((state) => state.updateBook)
  const removeBook = useShelfStore((state) => state.removeBook)

  if (action === 'record') {
    if (book.status === 'done') return null
    return (
      <PageRecordModal
        startPage={(book.currentPage ?? 0) + 1}
        pageCount={book.pageCount}
        onSave={({ endPage }) => {
          // TODO: 기록 저장 API·캘린더 기록 연동 전까지 읽은 쪽수만 반영 (끝까지 읽어도 상태는 그대로)
          updateBook(book.id, { currentPage: Math.max(book.currentPage ?? 0, endPage) })
          onClose()
        }}
        onClose={onClose}
      />
    )
  }

  if (action === 'status') {
    const initial: ReadingInfo = {
      status: book.status,
      startDate: book.startDate,
      endDate: book.endDate,
    }
    return (
      <ChangeStatusModal
        initial={initial}
        onApply={(info) => {
          updateBook(book.id, {
            // 읽고 싶은 책으로 바꾸면 날짜가 undefined로 덮여 지워짐
            startDate: undefined,
            endDate: undefined,
            ...info,
            // 완독으로 바꾸면 다 읽은 것으로 맞춤
            currentPage: info.status === 'done' ? book.pageCount : book.currentPage,
          })
          onClose()
        }}
        onClose={onClose}
      />
    )
  }

  if (action === 'edit') {
    return (
      <EditBookModal
        initial={{ title: book.title, author: book.author, pageCount: book.pageCount }}
        onApply={(value) => {
          updateBook(book.id, {
            ...value,
            // 총 쪽수를 줄이면 읽은 쪽수가 넘치지 않게 맞춤
            currentPage:
              book.currentPage === undefined
                ? undefined
                : Math.min(book.currentPage, value.pageCount),
          })
          onClose()
        }}
        onClose={onClose}
      />
    )
  }

  return (
    <ConfirmDialog
      title="책을 책장에서 삭제할까요?"
      description="내가 작성한 모든 기록이 삭제되며, 복구할 수 없어요"
      confirmLabel="삭제하기"
      compact
      onConfirm={() => {
        removeBook(book.id)
        if (onDeleted) onDeleted()
        else onClose()
      }}
      onCancel={onClose}
    />
  )
}

export default ShelfBookModals
