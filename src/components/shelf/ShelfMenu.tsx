import { useEffect, useId, useRef, useState } from 'react'
import icMore from '@/assets/icons/ic-more.svg'
import MaskIcon from '@/components/shared/MaskIcon'

export type ShelfMenuItem = {
  label: string
  icon: string
  onSelect: () => void
}

type ShelfMenuProps = {
  items: ShelfMenuItem[]
  /** 더보기 버튼 모양 (표지 카드: 20px 아이콘만 / 책장 상세: 56px 회색 버튼 / 모바일 책장 상세: 48px) */
  variant: 'icon' | 'button' | 'mobileButton'
  label: string
}

// 표지 카드 메뉴 폭(172px) + 화면 끝 여백
const ICON_MENU_WIDTH = 180

/** ⋮ 버튼 → 책 정보 수정 · 독서 상태 변경 · 책장에서 삭제 같은 메뉴 (피그마 W/Menu/bookedit) */
function ShelfMenu({ items, variant, label }: ShelfMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  // 표지 카드가 화면 오른쪽에 있으면 메뉴가 잘리지 않게 왼쪽으로 펼침
  const [opensLeft, setOpensLeft] = useState(false)
  const menuId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // 열려 있는 동안 바깥 클릭·ESC로 닫기
  useEffect(() => {
    if (!isOpen) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setIsOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const toggle = () => {
    const left = buttonRef.current?.getBoundingClientRect().left ?? 0
    setOpensLeft(left + ICON_MENU_WIDTH > document.documentElement.clientWidth)
    setIsOpen((open) => !open)
  }

  // 고른 동작이 창을 띄우면 닫은 뒤 ⋮ 버튼으로 포커스가 돌아오도록 먼저 옮겨둠
  const choose = (action: () => void) => {
    buttonRef.current?.focus()
    setIsOpen(false)
    action()
  }

  return (
    <div
      ref={rootRef}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null)) setIsOpen(false)
      }}
      className="relative shrink-0"
    >
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={toggle}
        className={
          variant === 'button'
            ? 'flex size-14 items-center justify-center rounded-2xl bg-action-white'
            : variant === 'mobileButton'
              ? 'flex size-12 items-center justify-center rounded-2xl bg-action-white'
              : 'flex'
        }
      >
        {variant === 'mobileButton' ? (
          <MaskIcon src={icMore} className="size-5 bg-text-secondary" />
        ) : (
          <img src={icMore} alt="" className={variant === 'button' ? 'size-6' : 'size-5'} />
        )}
      </button>

      {isOpen && (
        <ul
          id={menuId}
          className={`absolute z-30 flex w-max flex-col rounded-2xl border border-border-strong bg-surface-white px-3 py-1 shadow-strong ${variant === 'icon' ? `top-[calc(100%+4px)] ${opensLeft ? 'right-0' : 'left-0'}` : 'top-[calc(100%+8px)] right-0'} ${variant === 'mobileButton' ? 'min-w-[184px]' : 'min-w-[172px]'}`}
        >
          {items.map((item, index) => (
            <li
              key={item.label}
              className={
                index === 0
                  ? ''
                  : variant === 'mobileButton'
                    ? 'border-t-2 border-border-default'
                    : 'border-t-[1.5px] border-border-default'
              }
            >
              <button
                type="button"
                onClick={() => choose(item.onSelect)}
                className={`flex w-full items-center gap-2 py-3 whitespace-nowrap text-text-secondary ${variant === 'mobileButton' ? 'text-m-body-m/[22px] font-medium' : 'text-w-label-m'}`}
              >
                <img src={item.icon} alt="" className="size-5" />
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default ShelfMenu
