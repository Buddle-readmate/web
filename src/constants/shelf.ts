import type { ReadStatus } from '@/types/shelf'

/** 독서 상태 선택지 (화면에 보이는 순서) */
export const READ_STATUS_OPTIONS: { value: ReadStatus; label: string }[] = [
  { value: 'want', label: '읽고 싶은' },
  { value: 'reading', label: '읽는 중' },
  { value: 'done', label: '완독' },
]

/** '책장에 새로운 책을 추가했어요' 안내가 떠 있는 시간 (ms) */
export const SHELF_TOAST_DURATION = 4000
