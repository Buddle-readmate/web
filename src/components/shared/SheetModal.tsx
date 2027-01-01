import { useId, type ReactNode } from 'react'
import icClose from '@/assets/icons/ic-close.svg'
import { useBackdropClose } from '@/hooks/useBackdropClose'
import { useModal } from '@/hooks/useModal'

type SheetModalProps = {
  title: string
  description?: ReactNode
  onClose: () => void
  children: ReactNode
  /** 확인 창처럼 제목·설명을 가운데 정렬하고 제목을 한 단계 작게 */
  centered?: boolean
  /** 모바일 제목을 18px로 (연도 선택 시안) */
  smallTitle?: boolean
}

/**
 * 화면 크기에 따라 모양이 바뀌는 창
 * - 모바일: 아래에서 올라오는 바텀시트 (손잡이 + 제목 + 닫기)
 * - 웹(lg): 화면 가운데 모달 560px
 * 닫기: X 버튼 / ESC / 바깥 영역 클릭
 */
function SheetModal({
  title,
  description,
  onClose,
  children,
  centered = false,
  smallTitle = false,
}: SheetModalProps) {
  const titleId = useId()
  // 뒤 스크롤 막기, ESC 닫기, 포커스 이동·가두기·복귀
  const { dialogRef, trapFocus } = useModal(onClose)
  const backdropProps = useBackdropClose(onClose)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end bg-gray-900/50 lg:items-center lg:justify-center"
      {...backdropProps}
    >
      <div
        ref={dialogRef}
        onKeyDown={trapFocus}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="flex max-h-[calc(100dvh-24px)] w-full flex-col outline-none gap-5 overflow-y-auto rounded-t-3xl bg-surface-page px-6 pt-3 pb-[52px] lg:max-h-[calc(100dvh-64px)] lg:w-[560px] lg:gap-6 lg:rounded-2xl lg:bg-gray-50 lg:p-8 lg:shadow-modal"
      >
        <div className="flex justify-center lg:hidden">
          <span className="h-1 w-[84px] rounded-xl bg-[rgb(200_200_184/0.41)]" />
        </div>

        <header
          className={`flex items-start ${centered ? 'relative justify-center px-8 text-center' : 'justify-between'}`}
        >
          <div className={`flex flex-col gap-0.5 lg:gap-1 ${centered ? 'items-center' : ''}`}>
            <h2
              id={titleId}
              className={
                centered
                  ? 'text-m-label-l text-text-default lg:text-w-label-l'
                  : `${smallTitle ? 'text-m-label-l/7 font-semibold' : 'text-m-head-m'} text-text-default lg:text-w-head-m`
              }
            >
              {title}
            </h2>
            {description && (
              <p className="text-m-caption text-text-weak lg:text-w-caption">{description}</p>
            )}
          </div>
          <button
            type="button"
            aria-label="닫기"
            onClick={onClose}
            className={centered ? 'absolute top-0 right-0' : undefined}
          >
            <img src={icClose} alt="" className="size-6" />
          </button>
        </header>

        {children}
      </div>
    </div>
  )
}

export default SheetModal
