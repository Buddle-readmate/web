import { useId } from 'react'
import RoomFlowModal from '@/components/room/RoomFlowModal'

type ConfirmDialogProps = {
  title: string
  description: string
  /** 빨간 확인 버튼 문구 (삭제하기 / 나가기 / 내보내기) */
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
  /** 책장 삭제 확인: 모바일 제목 16px·설명 Regular, 화면 정가운데 (책장 상세 시안) */
  compact?: boolean
  /** 요청 중에는 버튼을 막고 닫히지 않음 */
  isPending?: boolean
  errorMessage?: string | null
}

/** 되돌릴 수 없는 동작 전에 한 번 더 묻는 창 (취소 / 빨간 확인 버튼) */
function ConfirmDialog({
  title,
  description,
  confirmLabel,
  onConfirm,
  onCancel,
  compact = false,
  isPending = false,
  errorMessage,
}: ConfirmDialogProps) {
  const titleId = useId()
  const handleCancel = () => {
    if (!isPending) onCancel()
  }

  return (
    <RoomFlowModal
      labelledBy={titleId}
      onClose={handleCancel}
      mobileVariant="card"
      mobileCentered={compact}
    >
      <div className={`flex flex-col lg:gap-6 ${compact ? 'gap-4' : 'gap-5'}`}>
        <div className={`flex flex-col lg:gap-1 ${compact ? '' : 'gap-1'}`}>
          <h2
            id={titleId}
            className={`text-text-default lg:text-w-head-m ${compact ? 'text-m-body-l/7 font-semibold' : 'text-m-head-m'}`}
          >
            {title}
          </h2>
          <p
            className={`text-m-body-m text-text-secondary lg:text-w-body-l-medium lg:font-medium ${compact ? '' : 'font-medium'}`}
          >
            {description}
          </p>
        </div>
        {errorMessage && (
          <p role="alert" className="text-m-caption text-text-error lg:text-w-caption">
            {errorMessage}
          </p>
        )}
        <div className="flex gap-2 lg:gap-3">
          {/* 실수로 확인하지 않도록 취소에 먼저 포커스 */}
          <button
            type="button"
            autoFocus
            onClick={handleCancel}
            aria-disabled={isPending}
            className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-action-white aria-disabled:opacity-60 text-m-label-m text-text-secondary lg:h-14 lg:text-w-label-l"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isPending}
            aria-busy={isPending}
            className="flex h-12 flex-1 items-center justify-center rounded-2xl bg-surface-error disabled:opacity-60 text-m-label-m text-text-error lg:h-14 lg:text-w-label-l"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </RoomFlowModal>
  )
}

export default ConfirmDialog
