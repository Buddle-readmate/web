import { Link } from 'react-router-dom'
import { useRef, useState, type KeyboardEvent } from 'react'
import HighlightText from '@/components/search/HighlightText'
import LoadState from '@/components/shared/LoadState'
import { useBookSearch } from '@/hooks/useBookSearch'
import type { SearchTab } from '@/types/search'
import { groupSearchResults } from '@/utils/search'

type SearchResultsProps = {
  query: string
  /** 결과 없음 화면의 '책 직접 추가하기' */
  onDirectAdd: () => void
}

const TABS: { value: SearchTab; label: string }[] = [
  { value: 'all', label: '전체' },
  { value: 'title', label: '책' },
  { value: 'author', label: '작가' },
]

/** 검색 결과: 전체 · 책 · 작가 탭 + 표지 목록 (결과가 없으면 안내) */
function SearchResults({ query, onDirectAdd }: SearchResultsProps) {
  const [tab, setTab] = useState<SearchTab>('all')
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const { books, isEnd, status, loadMore, retry } = useBookSearch(query)
  const results = groupSearchResults(books, query)
  const visibleBooks = results[tab]

  // 처음 불러오는 중이거나 첫 결과부터 실패 (더 보기 실패는 목록 아래에 표시)
  if (status !== 'ready' && books.length === 0) {
    return (
      <LoadState
        status={status}
        loadingMessage="책을 찾고 있어요"
        errorMessage="검색하지 못했어요"
        onRetry={retry}
        className="h-[322px]"
      />
    )
  }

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
              {/* 더 불러올 결과가 있으면 '30+' */}
              {label} {results[value].length}
              {!isEnd && '+'}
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
                <Link
                  to={`/books/${encodeURIComponent(book.id)}`}
                  state={{ book }}
                  className="flex flex-col gap-2"
                >
                  {book.coverUrl ? (
                    <img
                      src={book.coverUrl}
                      alt=""
                      loading="lazy"
                      width={128}
                      height={192}
                      className="aspect-[106/151] w-full rounded-sm object-cover shadow-[0_4px_10px_0_rgb(0_0_0/0.1)] lg:aspect-auto lg:h-48 lg:w-32 lg:rounded-lg lg:border-[1.5px] lg:border-border-strong lg:shadow-weak"
                    />
                  ) : (
                    <div className="aspect-[106/151] w-full rounded-sm bg-border-strong lg:aspect-auto lg:h-48 lg:w-32 lg:rounded-lg" />
                  )}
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

        {/* TODO: 결과를 더 불러오는 버튼은 시안이 없어 임시 모양 (디자인 확인 필요) */}
        {!isEnd && (
          <div className="flex flex-col items-center gap-2 pt-6">
            {status === 'error' && (
              <p role="alert" className="text-m-caption text-text-error lg:text-w-caption">
                더 불러오지 못했어요
              </p>
            )}
            <button
              type="button"
              onClick={status === 'error' ? retry : loadMore}
              disabled={status === 'loading'}
              aria-busy={status === 'loading'}
              className="flex h-12 items-center rounded-2xl bg-action-white px-7 text-m-label-m text-text-secondary disabled:opacity-60 lg:text-w-label-m"
            >
              {status === 'loading' ? '불러오는 중…' : status === 'error' ? '다시 시도' : '더 보기'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default SearchResults
