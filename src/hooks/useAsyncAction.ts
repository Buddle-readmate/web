import { useEffect, useRef, useState } from 'react'

/** 저장·삭제 같은 요청의 진행 상태와 실패 문구. 요청 중에 다시 부르면 무시 */
export function useAsyncAction() {
  const [isPending, setIsPending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const isPendingRef = useRef(false)
  const isMountedRef = useRef(false)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  /** onSuccess는 창이 아직 열려 있을 때만 부름 (뒤로가기로 이미 닫혔는데 또 닫지 않게) */
  const run = async (action: () => Promise<void>, onSuccess?: () => void) => {
    if (isPendingRef.current) return
    isPendingRef.current = true
    setIsPending(true)
    setErrorMessage(null)
    try {
      await action()
      if (isMountedRef.current) onSuccess?.()
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : '저장하지 못했어요. 다시 시도해 주세요.',
      )
    } finally {
      isPendingRef.current = false
      setIsPending(false)
    }
  }

  /** 창을 다시 열 때 이전 실패 문구 지우기 (진행 중인 요청은 그대로) */
  const clearError = () => setErrorMessage(null)

  return { isPending, errorMessage, run, clearError }
}
