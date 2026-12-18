import { Link } from 'react-router-dom'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'
import MaskIcon from '@/components/shared/MaskIcon'

type ShelfAddedToastProps = {
  /** 모바일 아래 위치 (검색 상세: 아래 고정 버튼 바로 위) */
  mobileBottomClassName?: string
}

/** 책장에 추가한 뒤 화면 아래에 잠깐 뜨는 안내 */
function ShelfAddedToast({ mobileBottomClassName = 'bottom-[52px]' }: ShelfAddedToastProps) {
  return (
    <div
      role="status"
      className={`fixed left-1/2 z-40 flex w-[calc(100%-48px)] -translate-x-1/2 items-center justify-between gap-6 rounded-2xl bg-black/60 py-3 pr-4 pl-5 text-m-body-m font-medium lg:bottom-[52px] lg:w-[480px] lg:max-w-[calc(100%-48px)] lg:gap-4 lg:px-6 lg:py-4 lg:text-w-label-l ${mobileBottomClassName}`}
    >
      <p className="text-text-contrast">책장에 새로운 책을 추가했어요</p>
      <Link to="/shelf" className="flex shrink-0 items-center gap-1 text-text-green">
        확인하러 가기
        <MaskIcon src={icChevronRight} className="size-4 bg-text-green lg:size-5" />
      </Link>
    </div>
  )
}

export default ShelfAddedToast
