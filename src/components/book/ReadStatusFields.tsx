import { READ_STATUS_OPTIONS } from '@/constants/shelf'
import type { useReadingInfo } from '@/hooks/useReadingInfo'
import DateField from './DateField'

type ReadStatusFieldsProps = ReturnType<typeof useReadingInfo>

/**
 * 독서 상태 카드 3개 + (읽는 중·완독일 때) 읽기 시작한 날짜·완독한 날짜
 * 내 책장에 추가 · 책 직접 추가 모달에서 같이 사용
 */
function ReadStatusFields({
  status,
  setStatus,
  startDate,
  setStartDate,
  endDate,
  setEndDate,
  hasDates,
  today,
}: ReadStatusFieldsProps) {
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <fieldset className="grid grid-cols-3 gap-2 lg:gap-3">
        <legend className="sr-only">독서 상태</legend>
        {READ_STATUS_OPTIONS.map((option) => (
          <label
            key={option.value}
            className="flex cursor-pointer flex-col items-center justify-end gap-1 overflow-hidden rounded-2xl bg-surface-gray-light pt-6 pb-4 lg:gap-2 has-[:checked]:bg-surface-green has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-border-green lg:aspect-square lg:pt-7"
          >
            <input
              type="radio"
              name="read-status"
              value={option.value}
              checked={status === option.value}
              onChange={() => setStatus(option.value)}
              className="sr-only"
            />
            {/* TODO: 상태별 그림 시안이 아직 회색 자리표시라 같은 크기의 빈 칸으로 둠 */}
            <span aria-hidden className="size-12 shrink-0 bg-surface-gray lg:size-16" />
            <span className="text-m-label-m text-text-secondary lg:text-w-label-m">
              {option.label}
            </span>
          </label>
        ))}
      </fieldset>

      {hasDates && (
        <div className="flex gap-2 lg:gap-3">
          <DateField
            label="읽기 시작한 날짜"
            value={startDate}
            max={endDate}
            onChange={setStartDate}
          />
          <DateField
            label="완독한 날짜"
            value={endDate}
            min={startDate}
            max={today}
            onChange={setEndDate}
          />
        </div>
      )}
    </div>
  )
}

export default ReadStatusFields
