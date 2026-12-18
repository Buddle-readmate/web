import icSearch from '@/assets/icons/ic-search.svg'
import HighlightText from '@/components/search/HighlightText'

type SearchSuggestionListProps = {
  query: string
  suggestions: string[]
  onSelect: (suggestion: string) => void
}

/** 입력 중 추천 검색어 (입력한 글자와 일치하는 부분 초록색) */
function SearchSuggestionList({ query, suggestions, onSelect }: SearchSuggestionListProps) {
  if (suggestions.length === 0) return null

  return (
    <ul aria-label="추천 검색어">
      {suggestions.map((suggestion) => (
        <li key={suggestion} className="lg:border-b-[1.5px] lg:border-border-strong">
          <button
            type="button"
            onClick={() => onSelect(suggestion)}
            className="flex w-full items-center gap-2 px-1 py-[15px] text-left text-m-body-l text-text-default lg:py-5 lg:text-w-body-l-medium lg:font-medium"
          >
            <img
              src={icSearch}
              alt=""
              width={20}
              height={20}
              className="size-4 shrink-0 lg:size-5"
            />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              <HighlightText text={suggestion} query={query} />
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export default SearchSuggestionList
