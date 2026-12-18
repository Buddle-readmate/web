import icBookOpen from '@/assets/icons/ic-book-open.svg'
import type { ReadingRecord } from '@/types/calendar'
import { formatDateLabel, formatShortDateLabel } from '@/utils/calendar'

type DayRecordPanelProps = {
  dateKey: string
  records: ReadingRecord[]
  isToday: boolean
  onAdd: () => void
  className?: string
}

function RecordItem({ record }: { record: ReadingRecord }) {
  const { author, publisher } = record.book
  const byline = [author, publisher].filter(Boolean).join(' · ')

  return (
    <li className="flex items-center gap-3 rounded-2xl bg-surface-white p-3 lg:items-start lg:gap-3.5 lg:rounded-none lg:bg-transparent lg:p-0">
      {record.book.coverUrl ? (
        <img
          src={record.book.coverUrl}
          alt=""
          className="h-12 w-[34px] shrink-0 rounded object-cover lg:h-16 lg:w-11 lg:border lg:border-border-default"
        />
      ) : (
        <span className="h-12 w-[34px] shrink-0 rounded bg-surface-brown lg:h-16 lg:w-11" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 lg:pt-[5px]">
        {/* 아이패드 가로처럼 패널이 좁아지면 제목이 잘리지 않고 쪽수 배지가 아랫줄로 */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5 lg:flex-col lg:items-start">
          <p className="min-w-0 text-m-body-m font-medium break-keep [overflow-wrap:anywhere] text-text-default lg:text-w-label-l lg:font-semibold">
            {record.book.title}
          </p>
          <span
            className={`shrink-0 rounded-full bg-surface-brown px-2 py-0.5 text-m-caption text-text-secondary-brown ${byline ? 'lg:hidden' : 'lg:bg-transparent lg:p-0 lg:text-w-caption lg:text-text-weak'}`}
          >
            {record.startPage}–{record.endPage}p
          </span>
          {/* 웹 시안: 제목 아래 저자 · 출판사 */}
          {byline && (
            <span className="hidden min-w-0 text-w-caption break-keep [overflow-wrap:anywhere] text-text-weak lg:block">
              {byline}
            </span>
          )}
        </div>
      </div>
    </li>
  )
}

/** 선택한 날짜의 독서 기록 (모바일: 달력 아래 / 웹: 달력 카드 오른쪽, 세로 구분선 옆) */
function DayRecordPanel({ dateKey, records, isToday, onAdd, className = '' }: DayRecordPanelProps) {
  const emptySummary = `${isToday ? '오늘 · ' : ''}아직 기록이 없어요`

  return (
    <section
      aria-labelledby="day-record-title"
      className={`flex flex-col gap-3 rounded-3xl bg-surface-gray-light p-5 lg:mt-9 lg:mb-[13px] lg:gap-[51px] lg:rounded-none lg:border-l lg:border-border-strong lg:bg-transparent lg:pt-1 lg:pr-10 lg:pb-6 lg:pl-[38px] ${className}`}
    >
      <div className="flex flex-col gap-0.5">
        <h3
          id="day-record-title"
          aria-label={formatDateLabel(dateKey)}
          className="text-m-label-l text-text-default lg:text-w-body-l-medium lg:font-medium lg:text-text-secondary"
        >
          <span className="lg:hidden">{formatDateLabel(dateKey)}</span>
          <span className="hidden lg:inline">{formatShortDateLabel(dateKey)}</span>
        </h3>
        {/* 웹 시안은 날짜 아래 바로 책 목록 (기록이 없을 때만 안내 문구) */}
        {records.length > 0 ? (
          <p className="text-m-caption text-green-600 lg:hidden">이날의 독서 기록이에요</p>
        ) : (
          <p className="text-m-caption text-text-weak lg:hidden">{emptySummary}</p>
        )}
      </div>

      {records.length > 0 ? (
        <ul className="flex flex-col gap-2 lg:gap-[22px]">
          {records.map((record) => (
            <RecordItem key={record.id} record={record} />
          ))}
        </ul>
      ) : (
        // 웹 시안(기록없음): 배경 없이 동그라미 + "아직 기록이 없어요" + 안내 두 줄
        <div className="flex flex-col items-center gap-2.5 rounded-2xl bg-surface-white px-5 py-6 text-center lg:-mt-[15px] lg:bg-transparent lg:px-0">
          <span className="flex size-11 items-center justify-center rounded-full bg-surface-brown lg:size-[68px]">
            <img src={icBookOpen} alt="" className="size-[22px] lg:size-8" />
          </span>
          <p className="text-m-body-l font-semibold text-text-default lg:text-w-body-l lg:font-semibold">
            <span className="lg:hidden">오늘 읽은 책을 기록해 보세요</span>
            <span className="hidden lg:inline">아직 기록이 없어요</span>
          </p>
          <p className="text-m-body-m text-text-secondary lg:text-w-caption lg:leading-5 lg:font-normal">
            <span className="lg:hidden">
              기록하면 그날 칸에
              <br />책 표지가 퍼즐처럼 채워져요
            </span>
            <span className="hidden lg:inline">
              오늘 읽은 책을 기록하면
              <br />
              그날 칸에 표지가 채워져요
            </span>
          </p>
        </div>
      )}

      {/* 웹: 버튼을 패널 맨 아래로 */}
      <div className="hidden flex-1 lg:block" />

      <button
        type="button"
        onClick={onAdd}
        className="rounded-2xl bg-action-green py-3.5 text-m-body-l/5 font-semibold text-text-contrast lg:text-w-label-s"
      >
        + 이 날 기록 추가
      </button>
    </section>
  )
}

export default DayRecordPanel
