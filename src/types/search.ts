/** 책 검색 결과 한 권 */
export type SearchBook = {
  /** 목록 key·상세 주소 (ISBN, 내가 직접 등록했던 책은 'custom-책id') */
  id: string
  /** 내가 직접 등록했던 책만 있음 (이미 서버에 등록된 책) */
  bookId?: number
  isbn?: string
  title: string
  author: string
  publisher?: string
  coverUrl?: string
}

/** 최근 검색어 (searchedAt: 검색한 시각, ms) */
export type RecentSearch = {
  query: string
  searchedAt: number
}

export type SearchTab = 'all' | 'title' | 'author'
