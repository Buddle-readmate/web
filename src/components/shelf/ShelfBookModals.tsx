import ConfirmDialog from '@/components/room/ConfirmDialog'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useShelfStore } from '@/stores/shelfStore'
import type { ShelfBook, ShelfBookAction } from '@/types/shelf'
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
  const setLocalInfo = useShelfStore((state) => state.setLocalInfo)
  const deletion = useAsyncAction()

  if (action === 'record') {
    if (book.status === 'done') return null
    return (
      <PageRecordModal
        startPage={book.currentPage + 1}
        pageCount={book.pageCount}
        onSave={({ endPage }) => {
          // TODO: 기록 저장 API가 없어 이번 접속에서만 반영 (새로고침하면 사라짐). API 나오면 교체
          setLocalInfo(book.id, { currentPage: Math.max(book.currentPage, endPage) })
          onClose()
        }}
        onClose={onClose}
      />
    )
  }

  if (action === 'status') {
    return (
      <ChangeStatusModal
        initial={{ status: book.status, startDate: book.startDate, endDate: book.endDate }}
        onApply={({ status }) => updateBook(book.id, { status })}
        onClose={onClose}
      />
    )
  }

  if (action === 'edit') {
    return (
      <EditBookModal
        initial={{ title: book.title, author: book.author, pageCount: book.pageCount }}
        pagesOnly={!book.isCustom}
        onApply={({ title, author, pageCount }) =>
          updateBook(book.id, book.isCustom ? { title, author, pageCount } : { pageCount })
        }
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
      isPending={deletion.isPending}
      errorMessage={deletion.errorMessage}
      onConfirm={() => void deletion.run(() => removeBook(book.id), onDeleted ?? onClose)}
      onCancel={onClose}
    />
  )
}

export default ShelfBookModals
