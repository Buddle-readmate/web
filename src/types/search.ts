/** 책 검색 결과 한 권 */
export type SearchBook = {
  id: number
  title: string
  author: string
  coverUrl: string
}

/** 최근 검색어 (searchedAt: 검색한 시각, ms) */
export type RecentSearch = {
  query: string
  searchedAt: number
}

export type SearchTab = 'all' | 'title' | 'author'
