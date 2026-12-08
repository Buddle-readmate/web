/** 독서 상태: 읽고 싶은 / 읽는 중 / 완독 */
export type ReadStatus = 'want' | 'reading' | 'done'

/** 내 책장에 담긴 책 한 권 (날짜: 'YYYY-MM-DD') */
export type ShelfBook = {
  bookId: number
  status: ReadStatus
  startDate?: string
  endDate?: string
  addedAt: number
}
