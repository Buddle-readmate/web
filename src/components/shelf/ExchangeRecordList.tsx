import { Link } from 'react-router-dom'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'
import exchangeEmptyNest from '@/assets/illustrations/exchange-empty-nest.svg'
import type { ShelfExchangeRecord } from '@/types/shelf'

/** 책장 상세 '교환독서' 탭: 이 책으로 교환독서방에 남긴 내 생각 목록 (없으면 안내) */
function ExchangeRecordList({ records }: { records: ShelfExchangeRecord[] }) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 py-14 text-center lg:py-[76px]">
        <div className="flex flex-col items-center gap-3">
          <img src={exchangeEmptyNest} alt="" width={105} height={118} className="shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="text-w-head-m text-text-secondary">교환독서 기록</p>
            <p className="text-w-body-l-medium font-medium text-text-weak">
              책 속 장면에 대해 이야기할 수 있어요
            </p>
          </div>
        </div>
        <Link
          to="/rooms/new"
          className="flex h-12 w-[156px] items-center justify-center rounded-2xl bg-action-green text-w-label-m text-text-contrast"
        >
          교환독서방 만들기
        </Link>
      </div>
    )
  }

  return (
    <ul className="flex flex-col">
      {records.map((record) => (
        <li
          key={record.id}
          className="flex flex-col gap-3 border-b-2 border-border-strong py-4 first:pt-0 last:border-b-0 last:pb-0 lg:border-b lg:first:pt-4 lg:last:border-b lg:last:pb-4"
        >
          {/* TODO: 시안의 생각 옆 ⋮ 메뉴는 항목 시안이 없어 빼 둠 */}
          <div className="flex flex-col gap-2">
            <p className="text-m-body-m/[22px] text-text-default lg:text-w-body-l">
              {record.content}
            </p>
            <p className="text-m-body-m text-text-weak lg:text-w-caption">{record.createdAt}</p>
          </div>
          <Link
            to={`/rooms/${record.roomId}/stories/${record.storyId}`}
            className="flex items-center justify-between gap-4 rounded-2xl border border-border-strong bg-surface-gray-light px-4 py-3 text-m-body-m lg:border-0 lg:text-w-body-m"
          >
            <span className="flex min-w-0 gap-2">
              <span className="shrink-0 font-medium text-text-secondary">{record.roomName}</span>
              <span className="truncate text-text-weak max-lg:leading-[22px]">
                P. {record.page}에서 {record.question}
              </span>
            </span>
            <img src={icChevronRight} alt="" className="size-5 shrink-0" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default ExchangeRecordList
