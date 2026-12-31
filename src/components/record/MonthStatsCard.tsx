import type { ReadingRecord } from '@/types/calendar'
import { getMonthCells, getRecordPages, toDateKey } from '@/utils/calendar'

// 그날 읽은 책 수에 따라 잔디 색 (0: 기록 없음)
const LEVEL_COLOR = [
  'bg-surface-white',
  'bg-green-300',
  'bg-green-400',
  'bg-green-500',
  'bg-green-600',
]

type MonthStatsCardProps = {
  year: number
  /** 1~12 */
  month: number
  /** 이번 달 기록 */
  records: ReadingRecord[]
  /** 지난달 읽은 쪽수 (비교 문구용) */
  prevMonthPages: number
  className?: string
}

/** 웹 독서 캘린더 왼쪽 말풍선 카드: 지난달 대비 + 이번 달 잔디 + 통계 */
function MonthStatsCard({
  year,
  month,
  records,
  prevMonthPages,
  className = '',
}: MonthStatsCardProps) {
  const pages = records.reduce((sum, record) => sum + getRecordPages(record), 0)
  const bookCount = new Set(records.map((record) => record.book.id)).size
  const dayCount = new Set(records.map((record) => record.date)).size
  const thoughtCount = records.filter((record) => record.memo.trim()).length
  const diff = pages - prevMonthPages

  const booksPerDay = new Map<string, Set<number>>()
  for (const record of records) {
    const books = booksPerDay.get(record.date) ?? new Set<number>()
    books.add(record.book.id)
    booksPerDay.set(record.date, books)
  }

  const stats = [
    { label: '쪽수', value: pages },
    { label: '권수', value: bookCount },
    { label: '출석일', value: dayCount },
    { label: '남긴 생각', value: thoughtCount },
  ]

  return (
    <section
      aria-label={`${month}월 독서 통계`}
      className={`relative flex flex-col gap-6 rounded-[20px] bg-surface-brown px-6 pt-[27px] pb-[50px] ${className}`}
    >
      {records.length === 0 ? (
        <p className="text-w-label-l font-medium text-text-default">
          아직 이번 달
          <br />
          기록이 없어요
        </p>
      ) : (
        <p className="text-w-label-l font-medium text-text-secondary-brown">
          지난달 대비
          <br />
          {diff >= 0 ? (
            <>
              <strong className="font-semibold text-text-green">{diff.toLocaleString()}p</strong> 더
              많이 읽고 있어요
            </>
          ) : (
            <>
              <strong className="font-semibold text-text-green">{(-diff).toLocaleString()}p</strong>{' '}
              더 읽으면 지난달만큼!
            </>
          )}
        </p>
      )}

      <ol className="grid grid-cols-7 gap-1.5">
        {getMonthCells(year, month).map((day, index) => {
          if (day === null)
            return (
              <li
                key={`blank-${index}`}
                aria-hidden
                className="aspect-square rounded-md bg-surface-page"
              />
            )
          const level = Math.min(booksPerDay.get(toDateKey(year, month, day))?.size ?? 0, 4)
          return (
            <li
              key={day}
              aria-label={`${day}일 ${level > 0 ? `${level}권` : '기록 없음'}`}
              className={`aspect-square rounded-md ${LEVEL_COLOR[level]}`}
            />
          )
        })}
      </ol>

      <dl className="mt-[5px] flex flex-col gap-2.5">
        {stats.map(({ label, value }) => (
          <div key={label} className="flex items-center gap-2">
            <dt className="shrink-0 text-w-body-m font-medium text-text-secondary">{label}</dt>
            <span aria-hidden className="h-px flex-1 bg-black/8" />
            <dd className="shrink-0 text-w-label-l text-text-secondary-brown">
              {value.toLocaleString()}
            </dd>
          </div>
        ))}
      </dl>

      {/* 책짹이 쪽으로 이어지는 생각 말풍선 동그라미 3개 */}
      <span
        aria-hidden
        className="absolute right-[31px] -bottom-[15px] size-[29px] rounded-full bg-inherit"
      />
      <span
        aria-hidden
        className="absolute right-[37px] -bottom-[41px] size-[19px] rounded-full bg-inherit"
      />
      <span
        aria-hidden
        className="absolute right-[53px] -bottom-[60px] size-3.5 rounded-full bg-inherit"
      />
    </section>
  )
}

export default MonthStatsCard
