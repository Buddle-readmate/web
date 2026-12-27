import { useEffect, useState } from 'react'
import { searchBooks } from '@/api/books'
import type { SearchBook } from '@/types/search'
import { getSuggestions } from '@/utils/search'

const SUGGESTION_DELAY = 300

/** 책 검색 결과 (더 보기로 이어 붙임). 검색어가 바뀌면 key로 새로 만들어 쓸 것 */
export function useBookSearch(query: string) {
  const [books, setBooks] = useState<SearchBook[]>([])
  const [isEnd, setIsEnd] = useState(false)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  // attempt: 같은 페이지를 다시 시도할 때 올림
  const [request, setRequest] = useState({ page: 1, attempt: 0 })

  useEffect(() => {
    let ignore = false
    searchBooks(query, request.page)
      .then((result) => {
        if (ignore) return
        setBooks((prev) => {
          const base = request.page === 1 ? [] : prev
          // 페이지가 겹쳐 같은 책이 또 오면 뺌
          const ids = new Set(base.map((book) => book.id))
          return [
            ...base,
            ...result.books.filter((book) => !ids.has(book.id) && Boolean(ids.add(book.id))),
          ]
        })
        setIsEnd(result.isEnd)
        setStatus('ready')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [query, request])

  const loadMore = () => {
    setStatus('loading')
    setRequest(({ page }) => ({ page: page + 1, attempt: 0 }))
  }
  const retry = () => {
    setStatus('loading')
    setRequest(({ page, attempt }) => ({ page, attempt: attempt + 1 }))
  }

  return { books, isEnd, status, loadMore, retry }
}

/** 입력 중 추천 검색어 (입력을 잠깐 멈췄을 때만 요청. 실패하면 추천 없이 넘어감) */
export function useBookSuggestions(query: string) {
  const [books, setBooks] = useState<SearchBook[]>([])

  useEffect(() => {
    if (!query) return
    let ignore = false
    const timer = window.setTimeout(() => {
      searchBooks(query, 1, 10)
        .then((result) => {
          if (!ignore) setBooks(result.books)
        })
        .catch(() => {})
    }, SUGGESTION_DELAY)
    return () => {
      ignore = true
      window.clearTimeout(timer)
    }
  }, [query])

  return getSuggestions(books, query)
}
