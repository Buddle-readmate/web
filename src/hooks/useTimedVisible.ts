import { useEffect, useRef, useState } from 'react'

/** 잠깐 보였다 사라지는 안내(토스트) 표시 상태. show()를 다시 부르면 시간이 처음부터 다시 셈 */
export function useTimedVisible(duration: number) {
  const [isVisible, setIsVisible] = useState(false)
  const timerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  const show = () => {
    setIsVisible(true)
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => setIsVisible(false), duration)
  }

  return { isVisible, show }
}
