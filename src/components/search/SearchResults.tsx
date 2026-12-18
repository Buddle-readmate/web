import { Link } from 'react-router-dom'
import { useRef, useState, type KeyboardEvent } from 'react'
import HighlightText from '@/components/search/HighlightText'
import type { SearchBook, SearchTab } from '@/types/search'
import { searchBooks } from '@/utils/search'

type SearchResultsProps = {
  query: string
  books: SearchBook[]
  /** 결과 없음 화면의 '책 직접 추가하기' */
  onDirectAdd: () => void
}

const TABS: { value: SearchTab; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'title', label: '책' },
  { value: 'author', label: '작가' },
]

/** 검색 결과: 전체 · 책 · 작가 탭 + 표지 목록 (결과가 없으면 안내) */
function SearchResults({ query, books, onDirectAdd }: SearchResultsProps) {
  const [tab, setTab] = useState<SearchTab>('all')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const results = searchBooks(books, query)
  const visibleBooks = results[tab]

  // 좌우 화살표로 탭 이동 (WAI-ARIA 탭 패턴)
  const handleTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const current = TABS.findIndex((item) => item.value === tab)
    const next = (current + (event.key === 'ArrowRight' ? 1 : -1) + TABS.length) % TABS.length
    setTab(TABS[next].value)
    tabRefs.current[next]?.focus()
  }

  return (
    <div className="flex flex-col gap-2 lg:gap-5">
      <div
        role="tablist"
        aria-label="검색 결과 분류"
        onKeyDown={handleTabKeyDown}
        className="flex h-11 lg:gap-6 lg:border-b-2 lg:border-border-strong"
      >
        {TABS.map(({ value, label }, index) => {
          const isSelected = tab === value
          return (
            <button
              key={value}
              ref={(element) => {
                tabRefs.current[index] = element
              }}
              type="button"
              role="tab"
              id={`search-tab-${value}`}
              aria-selected={isSelected}
              aria-controls="search-panel"
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setTab(value)}
              className={`flex flex-1 items-center justify-center border-b-[3px] text-m-label-s/[22px] font-semibold lg:-mb-0.5 lg:flex-none lg:border-b-2 lg:p-2 lg:text-w-label-l lg:font-medium ${isSelected ? 'border-surface-inverse text-text-default lg:border-text-green' : 'border-border-strong text-text-weak lg:border-transparent'}`}
            >
              {label} {results[value].length}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id="search-panel" aria-labelledby={`search-tab-${tab}`}>
        {visibleBooks.length === 0 ? (
          <div className="flex h-[322px] flex-col items-center justify-center gap-5 text-center lg:h-auto lg:py-[72px]">
            <div className="flex flex-col lg:gap-1">
              <p className="text-m-body-l/7 font-semibold text-text-secondary lg:text-w-head-m">
                검색 결과가 없어요
              </p>
              <p className="text-m-body-l/6 font-medium text-text-weak lg:text-w-body-l-medium">
                책 제목이나 저자 이름을 <span className="hidden lg:inline">다시 </span>확인해 주세요
              </p>
            </div>
            <button
              type="button"
              onClick={onDirectAdd}
              className="flex h-12 items-center justify-center rounded-2xl bg-action-green px-7 text-m-label-s/[22px] font-semibold text-text-contrast lg:w-[172px] lg:px-0 lg:text-w-label-l lg:font-medium"
            >
              책 직접 추가하기
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-x-3 gap-y-5 pt-2 lg:grid-cols-[repeat(auto-fill,128px)] lg:gap-6 lg:pt-0">
            {visibleBooks.map((book) => (
              <li key={book.id}>
                <Link to={`/books/${book.id}`} className="flex flex-col gap-2">
                  <img
                    src={book.coverUrl}
                    alt=""
                    width={128}
                    height={192}
                    className="aspect-[106/151] w-full rounded-sm object-cover shadow-[0_4px_10px_0_rgb(0_0_0/0.1)] lg:aspect-auto lg:h-48 lg:w-32 lg:rounded-lg lg:border-[1.5px] lg:border-border-strong lg:shadow-weak"
                  />
                  <div className="flex flex-col lg:px-0.5">
                    <p className="text-m-label-s font-semibold [overflow-wrap:anywhere] text-text-default lg:text-w-label-l lg:font-medium">
                      <HighlightText text={book.title} query={query} />
                    </p>
                    <p className="text-m-caption [overflow-wrap:anywhere] text-text-weak lg:text-w-body-m">
                      <HighlightText text={book.author} query={query} />
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export default SearchResults
