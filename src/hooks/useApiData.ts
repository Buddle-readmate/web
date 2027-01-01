import { useEffect, useState } from 'react'

/**
 * 화면에 들어올 때 서버 데이터 불러오기 (불러오는 중 / 실패 / 다시 시도)
 * load는 렌더마다 새로 만들지 않은 함수여야 함 (바뀌면 다시 불러옴)
 */
export function useApiData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<unknown>(null)
  const [requestCount, setRequestCount] = useState(0)

  useEffect(() => {
    let ignore = false
    load()
      .then((result) => {
        if (ignore) return
        setData(result)
        setError(null)
      })
      .catch((reason: unknown) => {
        if (!ignore) setError(reason)
      })
    return () => {
      ignore = true
    }
  }, [load, requestCount])

  const reload = () => {
    setError(null)
    setRequestCount((count) => count + 1)
  }

  // 이미 불러온 데이터가 있으면 다시 불러오다 실패해도 그대로 보여줌
  const status = data !== null ? 'ready' : error !== null ? 'error' : 'loading'
  return { data, setData, status, error, reload } as const
}
