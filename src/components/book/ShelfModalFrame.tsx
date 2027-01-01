import { useId, type ReactNode } from 'react'
import icClose from '@/assets/icons/ic-close.svg'
import { useBackdropClose } from '@/hooks/useBackdropClose'
import { useModal } from '@/hooks/useModal'

type ShelfModalFrameProps = {
  title: string
  onClose: () => void
  /** 요청 중에는 닫히지 않음 */
  isPending?: boolean
  errorMessage?: string | null
  children: ReactNode
}

/**
 * 책장 관련 창 틀 (제목 + 닫기). ESC·바깥 클릭·X로 닫힘
 * - 모바일: 아래에서 올라오는 바텀시트 (손잡이 + 제목 + 닫기)
 * - 웹(lg): 가운데 모달 520px
 */
function ShelfModalFrame({
  title,
  onClose,
  isPending = false,
  errorMessage,
  children,
}: ShelfModalFrameProps) {
  const titleId = useId()
  const handleClose = () => {
    if (!isPending) onClose()
  }
  const { dialogRef, trapFocus } = useModal(handleClose)
  const backdropProps = useBackdropClose(handleClose)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-dim lg:items-center lg:justify-center lg:px-6"
      {...backdropProps}
    >
      <div
        ref={dialogRef}
        onKeyDown={trapFocus}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[calc(100dvh-24px)] w-full flex-col gap-4 overflow-y-auto rounded-t-3xl bg-surface-page px-6 pt-3 pb-[52px] shadow-strong outline-none lg:max-h-[calc(100dvh-48px)] lg:max-w-[520px] lg:gap-6 lg:rounded-3xl lg:p-8"
      >
        <div className="flex justify-center lg:hidden">
          <span className="h-1 w-[84px] rounded-xl bg-[#c8c8b8]/40" />
        </div>
        <header className="flex items-center justify-between lg:items-start">
          <h2
            id={titleId}
            className="text-m-label-l tracking-[-0.4px] text-text-default lg:text-w-head-m lg:tracking-normal"
          >
            {title}
          </h2>
          <button type="button" aria-label="닫기" onClick={handleClose}>
            <img src={icClose} alt="" className="size-6 lg:size-7" />
          </button>
        </header>
        {children}
        {errorMessage && (
          <p role="alert" className="text-center text-m-caption text-text-error lg:text-w-caption">
            {errorMessage}
          </p>
        )}
      </div>
    </div>
  )
}

export default ShelfModalFrame
