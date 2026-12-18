import { useId } from 'react'
import icCalendar from '@/assets/icons/ic-calendar.svg'
import { formatDotDate } from '@/utils/book'

type DateFieldProps = {
  label: string
  /** 'YYYY-MM-DD' */
  value: string
  onChange: (value: string) => void
  min?: string
  max?: string
}

/** 날짜 입력칸: 시안 모양의 칸 위에 투명한 기본 날짜 입력을 덮어서 누르면 브라우저 달력이 열림 */
function DateField({ label, value, onChange, min, max }: DateFieldProps) {
  const id = useId()

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <label
        htmlFor={id}
        className="px-0.5 text-m-body-m font-medium text-text-secondary lg:px-0 lg:text-w-label-s lg:font-semibold"
      >
        {label}
      </label>
      <div className="relative flex h-[52px] items-center justify-between rounded-2xl border-[1.5px] border-border-default bg-surface-white px-4 has-[:focus-visible]:border-border-green">
        <span className="text-m-body-m/[22px] font-medium text-text-default lg:text-w-body-l-medium">
          {formatDotDate(value)}
        </span>
        <img src={icCalendar} alt="" className="size-5 lg:size-6" />
        <input
          id={id}
          type="date"
          required
          value={value}
          min={min}
          max={max}
          onChange={(event) => event.target.value && onChange(event.target.value)}
          onClick={(event) => event.currentTarget.showPicker?.()}
          className="absolute inset-0 cursor-pointer opacity-0"
        />
      </div>
    </div>
  )
}

export default DateField
