import { useId, type ReactNode } from 'react'
import icClose from '@/assets/icons/ic-close.svg'
import { useModal } from '@/hooks/useModal'

type ShelfModalFrameProps = {
  title: string
  onClose: () => void
  children: ReactNode
}

/** 책장 관련 가운데 모달 틀 (520px, 제목 + 닫기). ESC·바깥 클릭·X로 닫힘 */
function ShelfModalFrame({ title, onClose, children }: ShelfModalFrameProps) {
  const titleId = useId()
  const { dialogRef, trapFocus } = useModal(onClose)

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-dim px-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onKeyDown={trapFocus}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[calc(100dvh-48px)] w-full max-w-[520px] flex-col gap-6 overflow-y-auto rounded-3xl bg-surface-page p-8 shadow-strong outline-none"
      >
        <header className="flex items-start justify-between">
          <h2 id={titleId} className="text-w-head-m text-text-default">
            {title}
          </h2>
          <button type="button" aria-label="닫기" onClick={onClose}>
            <img src={icClose} alt="" className="size-7" />
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

export default ShelfModalFrame
