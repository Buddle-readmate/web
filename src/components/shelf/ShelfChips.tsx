type ShelfChipsProps<T extends string | number> = {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
  /** 모바일에서 작은 칩 (13px, 내 책장 상세) */
  small?: boolean
}

/** 책장 필터 칩 (연도 / 독서 상태). 모양은 교환독서 필터 칩과 같음 */
function ShelfChips<T extends string | number>({
  label,
  options,
  value,
  onChange,
  small = false,
}: ShelfChipsProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className={`flex flex-wrap lg:gap-2 ${small ? 'gap-1.5' : 'gap-2'}`}
    >
      {options.map((option) => {
        const isSelected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={`rounded-full py-1.5 lg:px-4 lg:text-w-label-s ${small ? 'px-3 text-caption font-semibold' : 'px-4 text-w-label-s'} ${isSelected ? 'bg-action-brown-selected text-text-contrast' : 'bg-action-brown text-text-secondary-brown'}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default ShelfChips
