import type { ReadStatus } from '@/types/shelf'

/** 독서 상태 선택지 (화면에 보이는 순서) */
export const READ_STATUS_OPTIONS: { value: ReadStatus; label: string }[] = [
  { value: 'want', label: '읽고 싶은' },
  { value: 'reading', label: '읽는 중' },
  { value: 'done', label: '완독' },
]
