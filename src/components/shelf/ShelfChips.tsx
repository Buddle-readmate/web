type ShelfChipsProps<T extends string | number> = {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** 책장 필터 칩 (연도 / 독서 상태). 모양은 교환독서 필터 칩과 같음 */
function ShelfChips<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: ShelfChipsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => {
        const isSelected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={`rounded-full px-4 py-1.5 text-w-label-s ${isSelected ? 'bg-action-brown-selected text-text-contrast' : 'bg-action-brown text-text-secondary-brown'}`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default ShelfChips
