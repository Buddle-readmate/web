import type { ReadStatus, ShelfBooksFilter, ShelfListFilter } from '@/types/shelf'

/** 독서 상태 선택지 (화면에 보이는 순서) */
export const READ_STATUS_OPTIONS: { value: ReadStatus; label: string }[] = [
  { value: 'want', label: '읽고 싶은' },
  { value: 'reading', label: '읽는 중' },
  { value: 'done', label: '완독' },
]

/**
 * 독서 상태를 고를 때 시작·완독 날짜도 고르게 할지
 * TODO: 책장 API가 날짜를 받지 않아 꺼 둠 (서버가 정한 날짜를 씀). API에 추가되면 켜기
 */
export const CAN_SAVE_READ_DATES: boolean = false

/** '책장에 새로운 책을 추가했어요' 안내가 떠 있는 시간 (ms) */
export const SHELF_TOAST_DURATION = 4000

/** 책장 오른쪽 목록 필터 칩 */
export const SHELF_LIST_FILTERS: { value: ShelfListFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'reading', label: '읽는 중' },
  { value: 'want', label: '읽고 싶은' },
]

/** 내 책장 상세 필터 칩 */
export const SHELF_BOOKS_FILTERS: { value: ShelfBooksFilter; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'reading', label: '읽는 중' },
  { value: 'want', label: '읽고 싶은' },
  { value: 'done', label: '완독' },
]
