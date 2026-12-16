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
    <div className="flex flex-col gap-5">
      <div
        role="tablist"
        aria-label="검색 결과 분류"
        onKeyDown={handleTabKeyDown}
        className="flex h-11 gap-6 border-b-2 border-border-strong"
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
              className={`-mb-0.5 flex items-center justify-center border-b-2 p-2 text-w-label-l ${isSelected ? 'border-text-green text-text-default' : 'border-transparent text-text-weak'}`}
            >
              {label} {results[value].length}
            </button>
          )
        })}
      </div>

      <div role="tabpanel" id="search-panel" aria-labelledby={`search-tab-${tab}`}>
        {visibleBooks.length === 0 ? (
          <div className="flex flex-col items-center gap-5 py-[72px] text-center">
            <div className="flex flex-col lg:gap-1">
              <p className="text-m-label-m/7 font-semibold text-text-secondary lg:text-w-head-m">
                검색 결과가 없어요
              </p>
              <p className="text-m-body-l/6 font-medium text-text-weak lg:text-w-body-l">
                책 제목이나 저자 이름을 다시 확인해 주세요
              </p>
            </div>
            <button
              type="button"
              onClick={onDirectAdd}
              className="flex h-12 w-[172px] items-center justify-center rounded-2xl bg-action-green text-w-label-l text-text-contrast"
            >
              책 직접 추가하기
            </button>
          </div>
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,128px)] gap-6">
            {visibleBooks.map((book) => (
              <li key={book.id}>
                <Link to={`/books/${book.id}`} className="flex flex-col gap-2">
                  <img
                    src={book.coverUrl}
                    alt=""
                    width={128}
                    height={192}
                    className="h-48 w-32 rounded-lg border-[1.5px] border-border-strong object-cover shadow-weak"
                  />
                  <div className="flex flex-col px-0.5">
                    <p className="text-w-label-l [overflow-wrap:anywhere] text-text-default">
                      <HighlightText text={book.title} query={query} />
                    </p>
                    <p className="text-w-body-m [overflow-wrap:anywhere] text-text-weak">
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
