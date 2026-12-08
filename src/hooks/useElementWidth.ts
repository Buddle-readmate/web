import { useCallback, useState } from 'react'
import { flushSync } from 'react-dom'

/**
 * 요소의 실제 폭 (숨겨져 있어 아직 못 쟀으면 null)
 * 붙자마자 한 번 재고, 폭이 바뀌면 바로 다시 그림 (처음 잘못된 크기로 잠깐 그려졌다 바뀌는 것 방지)
 */
export function useElementWidth<T extends HTMLElement = HTMLDivElement>() {
  const [width, setWidth] = useState<number | null>(null)
  const ref = useCallback((node: T | null) => {
    if (!node) return
    const initialWidth = node.getBoundingClientRect().width
    if (initialWidth > 0) setWidth(initialWidth)
    const observer = new ResizeObserver(([entry]) => {
      const nextWidth = entry.contentRect.width
      if (nextWidth === 0) return
      flushSync(() => setWidth(nextWidth))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return [ref, width] as const
}
