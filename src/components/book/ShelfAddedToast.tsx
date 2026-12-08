import { Link } from 'react-router-dom'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'
import MaskIcon from '@/components/shared/MaskIcon'

/** 책장에 추가한 뒤 화면 아래에 잠깐 뜨는 안내 */
function ShelfAddedToast() {
  return (
    <div
      role="status"
      className="fixed bottom-[52px] left-1/2 z-40 flex w-[480px] max-w-[calc(100%-48px)] -translate-x-1/2 items-center justify-between gap-4 rounded-2xl bg-black/60 px-6 py-4 text-w-label-l"
    >
      <p className="text-text-contrast">책장에 새로운 책을 추가했어요</p>
      <Link to="/shelf" className="flex shrink-0 items-center gap-1 text-text-green">
        확인하러 가기
        <MaskIcon src={icChevronRight} className="size-5 bg-text-green" />
      </Link>
    </div>
  )
}

export default ShelfAddedToast
