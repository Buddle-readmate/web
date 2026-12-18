import { useSyncExternalStore } from 'react'

/** 화면 크기 조건(예: '(width >= 64rem)')이 맞는지. CSS로 못 바꾸는 값(placeholder 등)에만 사용 */
export function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
  )
}
