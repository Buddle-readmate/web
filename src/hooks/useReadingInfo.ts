import { useState } from 'react'
import { CAN_SAVE_READ_DATES } from '@/constants/shelf'
import type { ReadingInfo, ReadStatus } from '@/types/shelf'
import { getTodayKey } from '@/utils/calendar'

/** 독서 상태·날짜 입력값 (상태를 고르기 전에는 status가 null) */
export function useReadingInfo(initial?: ReadingInfo) {
  const today = getTodayKey()
  const [status, setStatus] = useState<ReadStatus | null>(initial?.status ?? null)
  const [startDate, setStartDate] = useState(initial?.startDate ?? today)
  const [endDate, setEndDate] = useState(initial?.endDate ?? today)

  // TODO: 시안은 '읽는 중'에서도 완독한 날짜 칸을 보여줌. 읽고 싶은은 시안이 없어 날짜 칸 없이 둠 (디자인 확인 필요)
  const hasDates = CAN_SAVE_READ_DATES && (status === 'reading' || status === 'done')
  const info: ReadingInfo | null = status
    ? hasDates
      ? { status, startDate, endDate }
      : { status }
    : null

  return { status, setStatus, startDate, setStartDate, endDate, setEndDate, hasDates, today, info }
}
