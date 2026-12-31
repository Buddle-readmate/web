import { apiRequest } from '@/api/client'
import type { SearchBook } from '@/types/search'

type BookListResponse = {
  books: {
    isbn: string | null
    title: string
    author: string | null
    publisher: string | null
    coverImageUrl: string | null
  }[]
  /** 내가 직접 등록했던 책 (첫 페이지에만 옴) */
  customBooks: { bookId: number; title: string; author: string }[] | null
  isEnd: boolean
}

/** 서버에서 받을 수 있는 마지막 페이지 */
export const LAST_SEARCH_PAGE = 50

/** 책 검색. 내가 직접 등록했던 책을 맨 앞에 둠 */
export async function searchBooks(query: string, page = 1, size = 30) {
  const params = new URLSearchParams({ query, page: String(page), size: String(size) })
  const { books, customBooks, isEnd } = await apiRequest<BookListResponse>(
    `/books/search?${params}`,
  )
  const results: SearchBook[] = [
    ...(customBooks ?? []).map(({ bookId, title, author }) => ({
      id: `custom-${bookId}`,
      bookId,
      title,
      author,
    })),
    ...books.map((book) => ({
      id: book.isbn || `${book.title}-${book.author ?? ''}`,
      isbn: book.isbn || undefined,
      title: book.title,
      author: book.author ?? '',
      publisher: book.publisher || undefined,
      coverUrl: book.coverImageUrl || undefined,
    })),
  ]
  return { books: results, isEnd: isEnd || page >= LAST_SEARCH_PAGE }
}

/** ISBN으로 총 쪽수 조회 (정보가 없으면 null) */
export async function getPageCount(isbn: string) {
  const { totalPage } = await apiRequest<{ totalPage: number | null }>(
    `/books/page-count?${new URLSearchParams({ isbn })}`,
  )
  return totalPage || null
}

/** 책 등록 (custom: 직접 추가한 책). 책장에 담을 때 쓰는 bookId를 돌려줌 */
export async function createBook(book: Omit<SearchBook, 'id' | 'bookId'>, custom: boolean) {
  const { bookId } = await apiRequest<{ bookId: number }>('/books', {
    method: 'POST',
    body: {
      isbn: book.isbn,
      title: book.title,
      // 저자는 필수값인데 검색 결과에 비어 있는 책이 있음
      author: book.author || '저자 미상',
      publisher: book.publisher,
      coverImageUrl: book.coverUrl,
      custom,
    },
  })
  return bookId
}
