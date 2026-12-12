import type { FormEvent, RefObject } from 'react'
import icBack from '@/assets/icons/ic-back.svg'
import icCancel from '@/assets/icons/ic-cancel.svg'
import icSearch from '@/assets/icons/ic-search.svg'
import MaskIcon from '@/components/shared/MaskIcon'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  onSubmit: (value: string) => void
  onBack: () => void
  inputRef: RefObject<HTMLInputElement | null>
  autoFocus?: boolean
}

/** 뒤로가기 + 검색 입력창 (Enter로 검색, 오른쪽 X로 입력 지우기) */
function SearchBar({ value, onChange, onSubmit, onBack, inputRef, autoFocus }: SearchBarProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit(value)
  }

  const clear = () => {
    onChange('')
    inputRef.current?.focus()
  }

  return (
    <div className="flex items-center gap-4">
      <button type="button" aria-label="뒤로" onClick={onBack} className="flex shrink-0">
        <img src={icBack} alt="" width={28} height={28} className="size-7" />
      </button>
      <form
        role="search"
        onSubmit={handleSubmit}
        className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-2xl bg-surface-gray-light px-4"
      >
        <MaskIcon src={icSearch} className="size-5 bg-icon-secondary" />
        <label htmlFor="book-search" className="sr-only">
          책 검색
        </label>
        <input
          ref={inputRef}
          id="book-search"
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="책 제목이나 저자 이름으로 검색해주세요"
          enterKeyHint="search"
          autoComplete="off"
          autoFocus={autoFocus}
          className="min-w-0 flex-1 bg-transparent text-w-body-l font-medium text-text-default outline-none placeholder:text-text-weak [&::-webkit-search-cancel-button]:hidden"
        />
        {value && (
          <button
            type="button"
            aria-label="입력 지우기"
            onClick={clear}
            className="flex shrink-0 rounded-full bg-surface-gray p-1"
          >
            <img src={icCancel} alt="" width={12} height={12} className="size-3" />
          </button>
        )}
      </form>
    </div>
  )
}

export default SearchBar
