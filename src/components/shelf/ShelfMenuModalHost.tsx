import { useOverlayParam } from '@/hooks/useOverlayParam'
import { useShelfStore } from '@/stores/shelfStore'
import { isShelfBookAction } from '@/utils/shelf'
import ShelfBookModals from './ShelfBookModals'

/** 표지 카드 ⋮ 메뉴에서 고른 모달 띄우기 (?modal=동작:책id) */
function ShelfMenuModalHost() {
  const modal = useOverlayParam('modal')
  const [action, bookId] = (modal.value ?? '').split(/:(.*)/)
  const book = useShelfStore((state) => state.books.find((item) => item.id === bookId))

  if (!book || !isShelfBookAction(action)) return null
  return <ShelfBookModals book={book} action={action} onClose={modal.close} />
}

export default ShelfMenuModalHost
