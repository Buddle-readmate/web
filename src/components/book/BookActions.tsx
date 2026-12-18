import icBookOpen from '@/assets/icons/ic-book-open.svg'
import icCheckWhite from '@/assets/icons/ic-check-white.svg'
import icHeartOff from '@/assets/icons/ic-heart-off.svg'
import icHeartOn from '@/assets/icons/ic-heart-on.svg'
import icPlus from '@/assets/icons/ic-plus.svg'
import MaskIcon from '@/components/shared/MaskIcon'

type LikeButtonProps = {
  isLiked: boolean
  onToggleLike: () => void
  className?: string
}

/** 좋아요 버튼 (모바일은 제목 옆 48px, 웹은 버튼 줄 맨 앞 56px) */
export function LikeButton({ isLiked, onToggleLike, className = '' }: LikeButtonProps) {
  return (
    <button
      type="button"
      aria-label="좋아요"
      aria-pressed={isLiked}
      onClick={onToggleLike}
      className={`size-12 shrink-0 items-center justify-center rounded-2xl bg-action-white lg:size-14 ${className}`}
    >
      <img src={isLiked ? icHeartOn : icHeartOff} alt="" className="size-5 lg:size-6" />
    </button>
  )
}

type BookActionsProps = LikeButtonProps & {
  isOnShelf: boolean
  onAddToShelf: () => void
  onCreateRoom: () => void
}

/**
 * 책 상세 버튼 줄: 내 책장에 추가하기(추가 후 '책장에 추가된 책') · 교환독서방 만들기
 * 모바일은 화면 아래 고정, 웹은 좋아요까지 한 줄
 */
function BookActions({
  isLiked,
  isOnShelf,
  onToggleLike,
  onAddToShelf,
  onCreateRoom,
}: BookActionsProps) {
  const buttonClass =
    'flex h-14 w-full items-center justify-center gap-2 rounded-2xl pr-2 text-m-body-l/[26px] font-semibold lg:w-auto lg:flex-1 lg:text-w-label-l lg:font-medium'

  return (
    <div className="fixed inset-x-0 bottom-0 z-10 flex flex-col gap-2 bg-surface-page px-6 pt-4 pb-[52px] lg:static lg:z-auto lg:flex-row lg:items-center lg:gap-4 lg:bg-transparent lg:p-0">
      <LikeButton isLiked={isLiked} onToggleLike={onToggleLike} className="hidden lg:flex" />

      {isOnShelf ? (
        <p className={`${buttonClass} bg-surface-green text-text-green`}>
          <MaskIcon src={icCheckWhite} className="size-5 bg-text-green" />
          책장에 추가된 책
        </p>
      ) : (
        <button
          type="button"
          onClick={onAddToShelf}
          className={`${buttonClass} bg-action-green text-text-contrast`}
        >
          <MaskIcon src={icPlus} className="size-5 bg-text-contrast" />내 책장에 추가하기
        </button>
      )}

      <button
        type="button"
        onClick={onCreateRoom}
        className={`${buttonClass} border border-border-strong bg-action-white text-text-secondary`}
      >
        <MaskIcon src={icBookOpen} className="size-5 bg-icon-secondary" />
        교환독서방 만들기
      </button>
    </div>
  )
}

export default BookActions
