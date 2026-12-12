import icBookOpen from '@/assets/icons/ic-book-open.svg'
import icCheckWhite from '@/assets/icons/ic-check-white.svg'
import icHeartOff from '@/assets/icons/ic-heart-off.svg'
import icHeartOn from '@/assets/icons/ic-heart-on.svg'
import icPlus from '@/assets/icons/ic-plus.svg'
import MaskIcon from '@/components/shared/MaskIcon'

type BookActionsProps = {
  isLiked: boolean
  isOnShelf: boolean
  onToggleLike: () => void
  onAddToShelf: () => void
  onCreateRoom: () => void
}

/** 책 상세 버튼 줄: 좋아요 · 내 책장에 추가하기(추가 후 '책장에 추가된 책') · 교환독서방 만들기 */
function BookActions({
  isLiked,
  isOnShelf,
  onToggleLike,
  onAddToShelf,
  onCreateRoom,
}: BookActionsProps) {
  return (
    <div className="grid grid-cols-[56px_1fr] gap-4 lg:flex lg:items-center">
      <button
        type="button"
        aria-label="좋아요"
        aria-pressed={isLiked}
        onClick={onToggleLike}
        className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-action-white"
      >
        <img src={isLiked ? icHeartOn : icHeartOff} alt="" className="size-6" />
      </button>

      {isOnShelf ? (
        <p className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-surface-green pr-2 text-w-label-l text-text-green">
          <MaskIcon src={icCheckWhite} className="size-5 bg-text-green" />
          책장에 추가된 책
        </p>
      ) : (
        <button
          type="button"
          onClick={onAddToShelf}
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl bg-action-green pr-2 text-w-label-l text-text-contrast"
        >
          <MaskIcon src={icPlus} className="size-5 bg-text-contrast" />내 책장에 추가하기
        </button>
      )}

      <button
        type="button"
        onClick={onCreateRoom}
        className="col-span-2 flex h-14 flex-1 items-center justify-center gap-2 rounded-2xl border border-border-strong bg-action-white pr-2 text-w-label-l text-text-secondary"
      >
        <MaskIcon src={icBookOpen} className="size-5 bg-icon-secondary" />
        교환독서방 만들기
      </button>
    </div>
  )
}

export default BookActions
