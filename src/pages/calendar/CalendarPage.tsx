import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import calendarChakjjakiStack from '@/assets/characters/calendar-chakjjaki-draft.png'
import calendarChakjjaki from '@/assets/illustrations/calendar-empty-chakjjaki.svg'
import AppHeader from '@/components/shared/AppHeader'
import NotificationModal from '@/components/shared/NotificationModal'
import DayRecordPanel from '@/components/record/DayRecordPanel'
import MonthStatsCard from '@/components/record/MonthStatsCard'
import ReadingCalendar from '@/components/record/ReadingCalendar'
import RecordAddSheet from '@/components/record/RecordAddSheet'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { CALENDAR_RECORDS_MOCK, EXCHANGE_BOOKS_MOCK } from '@/mocks/calendar'
import { HOME_MOCK } from '@/mocks/home'
import { useReadingRecordStore } from '@/stores/readingRecordStore'
import type { NewReadingRecord } from '@/types/calendar'
import { getRecordPages, getTodayKey, parseDateKey, toDateKey } from '@/utils/calendar'

function CalendarPage() {
  const [searchParams] = useSearchParams()
  const todayKey = getTodayKey()
  const today = parseDateKey(todayKey)

  // TODO: 독서 기록 API 연동 전까지 더미 데이터 (개발 중 /calendar?mock=empty 로 빈 상태 확인)
  const baseRecords =
    import.meta.env.DEV && searchParams.get('mock') === 'empty' ? [] : CALENDAR_RECORDS_MOCK
  const addedRecords = useReadingRecordStore((state) => state.addedRecords)
  const addRecord = useReadingRecordStore((state) => state.addRecord)
  const records = [...baseRecords, ...addedRecords]
  const [viewMonth, setViewMonth] = useState({ year: today.year, month: today.month })
  const [selectedKey, setSelectedKey] = useState(todayKey)
  // 기록 추가는 ?sheet=add-record 로 캘린더 위에 띄움 (뒤로가기로 닫힘)
  const sheet = useOverlayParam('sheet')
  // 알림은 홈으로 이동하지 않고 이 화면 위에 ?panel=notifications 로 띄움
  const panel = useOverlayParam('panel')
  const [isFutureToastVisible, setIsFutureToastVisible] = useState(false)
  const toastTimerRef = useRef<number | undefined>(undefined)

  const { year, month } = viewMonth
  const monthPrefix = toDateKey(year, month, 1).slice(0, 8)
  const monthRecords = records.filter((record) => record.date.startsWith(monthPrefix))
  const selectedRecords = records.filter((record) => record.date === selectedKey)
  const prevMonth = new Date(year, month - 2, 1)
  const prevMonthPrefix = toDateKey(prevMonth.getFullYear(), prevMonth.getMonth() + 1, 1).slice(
    0,
    8,
  )
  const prevMonthPages = records
    .filter((record) => record.date.startsWith(prevMonthPrefix))
    .reduce((sum, r) => sum + getRecordPages(r), 0)

  // 달을 옮기면 이번 달은 오늘, 다른 달은 1일을 선택
  const moveMonth = (offset: number) => {
    const date = new Date(year, month - 1 + offset, 1)
    const next = { year: date.getFullYear(), month: date.getMonth() + 1 }
    setViewMonth(next)
    const isThisMonth = next.year === today.year && next.month === today.month
    setSelectedKey(isThisMonth ? todayKey : toDateKey(next.year, next.month, 1))
  }

  const goToday = () => {
    setViewMonth({ year: today.year, month: today.month })
    setSelectedKey(todayKey)
  }

  // 미래 날짜에 기록을 추가하려 하면 위에 잠깐 안내
  const showFutureToast = () => {
    setIsFutureToastVisible(true)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setIsFutureToastVisible(false), 2000)
  }

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

  const handleSave = (record: NewReadingRecord) => {
    // TODO: 기록 저장 API 연동
    addRecord(record)
    sheet.close()
  }

  return (
    <div>
      <div className="mx-auto max-w-[1440px]">
        {/* TODO: 알림 API 연동 시 공통 상태로 (지금은 홈과 같은 더미 데이터) */}
        <AppHeader
          hasUnreadNotification={HOME_MOCK.hasUnreadNotification}
          onOpenNotifications={() => panel.open('notifications')}
        />

        <main className="flex flex-col gap-6 px-6 pt-6 pb-6 lg:px-10 lg:pt-[63px] lg:pb-9 desktop:px-[100px]">
          {/* 웹 시안(최종ver)은 페이지 제목 없이 바로 카드 (스크린리더용 제목만 남김) */}
          <div className="relative flex flex-col gap-1 lg:sr-only">
            <h2 className="text-[24px]/[34px] font-semibold tracking-[-0.5px] text-text-default">
              독서 캘린더
            </h2>
            <p className="text-m-body-m font-medium text-text-secondary lg:hidden">
              날짜를 누르면 그날의 독서 기록을 볼 수 있어요
            </p>
            {/* 모바일: 제목 오른쪽 책 위 책짹이 (아래 책이 달력 카드에 살짝 걸침) */}
            <img
              src={calendarChakjjakiStack}
              alt=""
              width={49}
              height={89}
              className="absolute -top-[3px] right-2.5 h-[89px] w-auto lg:hidden"
            />
          </div>

          {/* 모바일: 달력 → 기록
              웹(아이패드 가로 포함): 시안(1440px) 폭 277:923 비율로
              왼쪽 통계 말풍선 + 책짹이 / 오른쪽 카드(달력 | 선택한 날 기록) */}
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[277fr_923fr] lg:items-start lg:gap-[37px]">
            {/* 통계 말풍선 카드 + 책짹이 (피그마 "독서 캘린더(최종ver)") */}
            <aside className="hidden lg:mt-0.5 lg:flex lg:min-w-0 lg:flex-col">
              <MonthStatsCard
                year={year}
                month={month}
                records={monthRecords}
                prevMonthPages={prevMonthPages}
              />
              <img
                src={calendarChakjjaki}
                alt=""
                width={284}
                height={178}
                className="mt-[33px] -ml-[5px] h-auto w-[102.5%] max-w-none"
              />
            </aside>

            <div className="flex flex-col gap-6 lg:min-w-0 lg:flex-row lg:gap-0 lg:overflow-hidden lg:rounded-[20px] lg:bg-surface-white lg:shadow-card">
              <ReadingCalendar
                year={year}
                month={month}
                records={monthRecords}
                todayKey={todayKey}
                selectedKey={selectedKey}
                onSelect={setSelectedKey}
                onPrevMonth={() => moveMonth(-1)}
                onNextMonth={() => moveMonth(1)}
                onToday={goToday}
                className="lg:min-w-0 lg:flex-1"
              />
              <DayRecordPanel
                dateKey={selectedKey}
                records={selectedRecords}
                isToday={selectedKey === todayKey}
                onAdd={() => {
                  if (selectedKey > todayKey) showFutureToast()
                  else sheet.open('add-record')
                }}
                className="lg:w-[33.9%] lg:shrink-0"
              />
            </div>
          </div>
        </main>
      </div>

      {isFutureToastVisible && (
        <p
          role="status"
          className="fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full bg-gray-900 px-4 py-2 text-m-caption whitespace-nowrap text-text-contrast shadow-tab lg:text-w-caption"
        >
          미래 날짜는 기록할 수 없어요
        </p>
      )}

      {sheet.value === 'add-record' && (
        <RecordAddSheet
          dateKey={selectedKey}
          books={EXCHANGE_BOOKS_MOCK}
          onSave={handleSave}
          onClose={sheet.close}
        />
      )}

      {panel.value === 'notifications' && (
        <NotificationModal notifications={HOME_MOCK.notifications} onClose={panel.close} />
      )}
    </div>
  )
}

export default CalendarPage
