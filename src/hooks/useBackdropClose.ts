import { useRef, type MouseEvent, type PointerEvent } from 'react'

/**
 * 창의 어두운 바깥 영역을 누르면 닫기
 * 누른 곳과 뗀 곳이 모두 바깥일 때만 닫음 (창 안에서 글자를 끌어 선택하다 밖에서 떼도 안 닫히게)
 *
 * 사용: 바깥 영역 요소에 `{...useBackdropClose(onClose)}`를 붙임
 */
export function useBackdropClose(onClose: () => void) {
  const pressedOutsideRef = useRef(false)

  return {
    onPointerDown: (event: PointerEvent) => {
      pressedOutsideRef.current = event.target === event.currentTarget
    },
    onClick: (event: MouseEvent) => {
      if (pressedOutsideRef.current && event.target === event.currentTarget) onClose()
      pressedOutsideRef.current = false
    },
  }
}
