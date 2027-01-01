import { Link } from 'react-router-dom'
import icBookEdit from '@/assets/icons/ic-book-edit.svg'
import icBookStatus from '@/assets/icons/ic-book-status.svg'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'
import icHeartBadge from '@/assets/icons/ic-heart-badge.svg'
import icTrash from '@/assets/icons/ic-trash.svg'
import MaskIcon from '@/components/shared/MaskIcon'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import type { ShelfBook, ShelfBookAction } from '@/types/shelf'
import ShelfMenu from './ShelfMenu'

type ShelfCoverCardProps = {
  book: ShelfBook
  /** 모바일에서 칸 폭에 맞춘 작은 카드 (읽는 중 상세, 시안 98×147) */
  small?: boolean
}

/**
 * 책장 오른쪽 목록의 표지 카드 (128×192). 표지를 누르면 책장 상세로
 * - 좋아요한 책: 오른쪽 위 하트
 * - 교환독서 중인 책: 아래 '교환독서 >' 띠 (누르면 그 교환독서방으로)
 * - 제목 옆 ⋮: 책 정보 수정 · 독서 상태 변경 · 책장에서 삭제 (모달은 ShelfMenuModalHost가 띄움)
 */
function ShelfCoverCard({ book, small = false }: ShelfCoverCardProps) {
  const modal = useOverlayParam('modal')
  const openModal = (action: ShelfBookAction) => () => modal.open(`${action}:${book.id}`)

  return (
    <li className={`flex flex-col gap-2 lg:w-32 ${small ? 'min-w-0' : 'w-32'}`}>
      <div
        className={`relative flex flex-col justify-between overflow-hidden rounded-lg border-[1.5px] border-border-strong bg-border-strong shadow-weak lg:h-48 lg:w-32 ${small ? 'aspect-[2/3]' : 'h-48 w-32'}`}
      >
        {book.coverUrl && (
          <img
            src={book.coverUrl}
            alt=""
            loading="lazy"
            className="absolute inset-0 size-full object-cover"
          />
        )}
        {/* 표지 전체를 덮는 상세 링크. 교환독서 띠는 그 위에 따로 눌림 */}
        <Link
          to={`/shelf/${book.id}`}
          aria-label={`${book.title} 상세`}
          className="absolute inset-0"
        />
        <div className="pointer-events-none relative flex h-10 justify-end p-2">
          {book.isLiked && <img src={icHeartBadge} alt="좋아요" className="size-6" />}
        </div>
        {book.roomId !== undefined && (
          <Link
            to={`/rooms/${book.roomId}`}
            className={`relative flex items-center justify-between bg-[rgb(161_214_36/0.7)] text-text-contrast lg:h-7 lg:px-2 lg:text-w-caption ${small ? 'h-[22px] px-1.5 text-m-caption' : 'h-7 px-2 text-w-caption'}`}
          >
            교환독서
            <MaskIcon src={icChevronRight} className="size-4 bg-text-contrast" />
          </Link>
        )}
      </div>
      <div className="flex items-center gap-1">
        <p
          className={`min-w-0 flex-1 truncate font-medium text-text-default lg:px-0.5 lg:text-w-body-l-medium ${small ? 'text-caption' : 'px-0.5 text-w-body-l-medium'}`}
        >
          {book.title}
        </p>
        <ShelfMenu
          variant="icon"
          label={`${book.title} 메뉴`}
          items={[
            { label: '책 정보 수정', icon: icBookEdit, onSelect: openModal('edit') },
            { label: '독서 상태 변경', icon: icBookStatus, onSelect: openModal('status') },
            { label: '책장에서 삭제', icon: icTrash, onSelect: openModal('delete') },
          ]}
        />
      </div>
    </li>
  )
}

export default ShelfCoverCard
