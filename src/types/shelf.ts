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
  /** 좋아요 표시한 책 (표지 오른쪽 위 하트) */
  isLiked?: boolean
  /** 이 책으로 참여 중인 교환독서방 (표지 아래 '교환독서' 띠) */
  roomId?: number
  /** 지금까지 읽은 마지막 쪽 (기록이 없으면 0) */
  currentPage?: number
}

/** 책장 상세 '교환독서' 탭: 이 책으로 교환독서방에 남긴 내 생각 */
export type ShelfExchangeRecord = {
  id: number
  content: string
  /** 'YYYY.MM.DD' */
  createdAt: string
  roomId: number
  roomName: string
  storyId: number
  page: number
  question: string
}

/** 책장 오른쪽 목록 필터 */
export type ShelfListFilter = 'all' | 'reading' | 'want'

/** 책 한 권에 띄우는 모달: 독서 기록 · 독서 상태 변경 · 책 정보 수정 · 삭제 확인 */
export type ShelfBookAction = 'record' | 'status' | 'edit' | 'delete'
