/** 독서 상태: 읽고 싶은 / 읽는 중 / 완독 */
export type ReadStatus = 'want' | 'reading' | 'done'

/** 독서 상태와 날짜 (날짜: 'YYYY-MM-DD', 읽고 싶은은 날짜 없음) */
export type ReadingInfo = {
  status: ReadStatus
  startDate?: string
  endDate?: string
}

/**
 * 내 책장에 담긴 책 한 권
 * - 검색해서 추가한 책: searchBookId가 있음
 * - 직접 추가한 책: 표지 없음
 */
export type ShelfBook = ReadingInfo & {
  id: string
  searchBookId?: number
  title: string
  author: string
  coverUrl?: string
  pageCount: number
  addedAt: number
}
