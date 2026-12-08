import { Link } from 'react-router-dom'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'
import icHeartBadge from '@/assets/icons/ic-heart-badge.svg'
import MaskIcon from '@/components/shared/MaskIcon'
import type { ShelfBook } from '@/types/shelf'

/**
 * 책장 오른쪽 목록의 표지 카드 (128×192)
 * - 좋아요한 책: 오른쪽 위 하트
 * - 교환독서 중인 책: 아래 '교환독서 >' 띠 (누르면 그 교환독서방으로)
 */
function ShelfCoverCard({ book }: { book: ShelfBook }) {
  return (
    <li className="flex w-32 flex-col gap-2">
      {/* TODO: 표지를 누르면 책장 상세로 이동 (책장 상세 작업 때 연결) */}
      <div className="relative flex h-48 w-32 flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-border-strong bg-border-strong shadow-weak">
        {book.coverUrl && (
          <img
            src={book.coverUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        <div className="relative flex h-10 justify-end p-2">
          {book.isLiked && <img src={icHeartBadge} alt="좋아요" className="size-6" />}
        </div>
        {book.roomId !== undefined && (
          <Link
            to={`/rooms/${book.roomId}`}
            className="relative flex h-7 items-center justify-between bg-[rgb(161_214_36/0.7)] px-2 text-w-caption text-text-contrast"
          >
            교환독서
            <MaskIcon src={icChevronRight} className="size-4 bg-text-contrast" />
          </Link>
        )}
      </div>
      <p className="truncate px-0.5 text-w-body-l font-medium text-text-default">{book.title}</p>
    </li>
  )
}

export default ShelfCoverCard
