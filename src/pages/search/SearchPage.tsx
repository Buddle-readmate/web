import { useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import DirectAddModal from '@/components/book/DirectAddModal'
import ShelfAddedToast from '@/components/book/ShelfAddedToast'
import RecentSearchList from '@/components/search/RecentSearchList'
import SearchBar from '@/components/search/SearchBar'
import SearchResults from '@/components/search/SearchResults'
import SearchSuggestionList from '@/components/search/SearchSuggestionList'
import { SHELF_TOAST_DURATION } from '@/constants/shelf'
import { useGoBack } from '@/hooks/useGoBack'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { useTimedVisible } from '@/hooks/useTimedVisible'
import { SEARCH_BOOKS_MOCK } from '@/mocks/search'
import { useRecentSearchStore } from '@/stores/recentSearchStore'
import { useShelfStore } from '@/stores/shelfStore'
import type { ShelfBook } from '@/types/shelf'
import { getSuggestions } from '@/utils/search'

// TODO: 모바일 검색 시안 확정되면 모바일 레이아웃 맞추기 (지금은 웹 시안 기준)
function SearchPage() {
  const goBack = useGoBack('/')
  const inputRef = useRef<HTMLInputElement>(null)
  // 검색한 단어는 ?q= 에 저장 (새로고침·뒤로가기에도 결과 유지)
  const [searchParams, setSearchParams] = useSearchParams()
  const modal = useOverlayParam('modal')
  const addBook = useShelfStore((state) => state.addBook)
  const toast = useTimedVisible(SHELF_TOAST_DURATION)
  const submittedQuery = searchParams.get('q') ?? ''
  const [input, setInput] = useState(submittedQuery)
  // 검색 결과에서 뒤로가기 등으로 주소의 검색어가 바뀌면 입력창도 맞춤
  const [syncedQuery, setSyncedQuery] = useState(submittedQuery)
  if (syncedQuery !== submittedQuery) {
    setSyncedQuery(submittedQuery)
    setInput(submittedQuery)
  }

  const recentSearches = useRecentSearchStore((state) => state.recentSearches)
  const addRecentSearch = useRecentSearchStore((state) => state.addRecentSearch)
  const removeRecentSearch = useRecentSearchStore((state) => state.removeRecentSearch)
  const clearRecentSearches = useRecentSearchStore((state) => state.clearRecentSearches)

  // TODO: 책 검색 API 연동 (지금은 더미 데이터에서 검색)
  const books = SEARCH_BOOKS_MOCK
  const trimmedInput = input.trim()
  const isShowingResults = submittedQuery !== '' && input === submittedQuery

  const search = (value: string) => {
    const query = value.trim()
    if (!query) return
    addRecentSearch(query)
    setInput(query)
    // 같은 검색어를 다시 검색하면 기록을 쌓지 않음
    if (query !== submittedQuery) setSearchParams({ q: query })
    inputRef.current?.blur()
  }

  const handleDirectAdd = (book: Omit<ShelfBook, 'id' | 'addedAt'>) => {
    addBook(book)
    modal.close()
    toast.show()
  }

  return (
    <div className="min-h-dvh bg-surface-page">
      <main className="mx-auto flex w-full max-w-[968px] flex-col gap-6 px-6 pt-6 pb-10 lg:px-10 lg:pt-[100px]">
        <h1 className="sr-only">책 검색</h1>
        <SearchBar
          value={input}
          onChange={setInput}
          onSubmit={search}
          onBack={goBack}
          inputRef={inputRef}
          autoFocus={!submittedQuery}
        />

        {isShowingResults ? (
          <SearchResults
            key={submittedQuery}
            query={submittedQuery}
            books={books}
            onDirectAdd={() => modal.open('direct-add')}
          />
        ) : trimmedInput ? (
          <div className="-mt-5">
            <SearchSuggestionList
              query={trimmedInput}
              suggestions={getSuggestions(books, trimmedInput)}
              onSelect={search}
            />
          </div>
        ) : (
          <RecentSearchList
            items={recentSearches}
            onSelect={search}
            onRemove={removeRecentSearch}
            onClear={clearRecentSearches}
          />
        )}
      </main>

      {modal.value === 'direct-add' && (
        <DirectAddModal onAdd={handleDirectAdd} onClose={modal.close} />
      )}
      {toast.isVisible && <ShelfAddedToast />}
    </div>
  )
}

export default SearchPage
