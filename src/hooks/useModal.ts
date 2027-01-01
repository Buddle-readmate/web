import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

/**
 * 모달·바텀시트가 열려 있는 동안 공통 동작
 * - 뒤 화면 스크롤 막기
 * - ESC로 닫기 (안쪽 입력칸이 ESC를 먼저 쓴 경우는 제외)
 * - 열리면 창으로 포커스 옮기기, Tab이 창 밖으로 빠지지 않게 가두기, 닫으면 연 버튼으로 포커스 돌려주기
 *
 * 사용: 창 요소에 `ref={dialogRef}`, `onKeyDown={trapFocus}`, `tabIndex={-1}`를 붙임
 */
export function useModal<T extends HTMLElement = HTMLDivElement>(onClose: () => void) {
  const dialogRef = useRef<T>(null)
  const onCloseRef = useRef(onClose)
  // 창을 열기 직전 포커스 (닫으면 돌려줌)
  // 안쪽 autoFocus가 먼저 포커스를 가져가기 전, 처음 그릴 때 한 번만 기억
  const [previousFocus] = useState(() => document.activeElement as HTMLElement | null)

  useEffect(() => {
    onCloseRef.current = onClose
  })

  useEffect(() => {
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    // 안쪽 요소가 autoFocus로 포커스를 먼저 가져갔으면 그대로 둠
    if (!dialogRef.current?.contains(document.activeElement)) dialogRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      // 안쪽 입력칸이 ESC를 먼저 쓴 경우(검색어 지우기 등)는 닫지 않음
      if (event.key === 'Escape' && !event.defaultPrevented) onCloseRef.current()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', handleKeyDown)
      previousFocus?.focus?.()
    }
  }, [previousFocus])

  // Tab 포커스가 창 밖(뒤 화면)으로 빠지지 않게 처음·끝에서 돌리기
  const trapFocus = (event: ReactKeyboardEvent<T>) => {
    if (event.key !== 'Tab' || !dialogRef.current) return
    const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
      // 비활성 fieldset 안의 요소처럼 포커스를 못 받는 것도 제외
      (element) => element.offsetParent !== null && !element.matches(':disabled'),
    )
    if (focusables.length === 0) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    const active = document.activeElement
    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && active === last) {
      event.preventDefault()
      first.focus()
    }
  }

  return { dialogRef, trapFocus }
}
