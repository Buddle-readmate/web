import { useEffect } from 'react'
import { useShelfStore } from '@/stores/shelfStore'

/** 내 책장. 화면에 들어올 때마다 새로 불러오고, 그동안은 먼저 불러온 책장을 보여줌 */
export function useShelf() {
  const books = useShelfStore((state) => state.books)
  const status = useShelfStore((state) => state.status)
  const load = useShelfStore((state) => state.load)

  useEffect(() => {
    void load()
  }, [load])

  return { books, status, reload: load }
}
