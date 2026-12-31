import { useSearchParams } from 'react-router-dom'
import LoadState from '@/components/shared/LoadState'
import ShelfChips from '@/components/shelf/ShelfChips'
import ShelfCoverCard from '@/components/shelf/ShelfCoverCard'
import ShelfListEmpty from '@/components/shelf/ShelfListEmpty'
import ShelfMenuModalHost from '@/components/shelf/ShelfMenuModalHost'
import ShelfTitle from '@/components/shelf/ShelfTitle'
import { SHELF_LIST_FILTERS } from '@/constants/shelf'
import { useGoBack } from '@/hooks/useGoBack'
import { useShelf } from '@/hooks/useShelf'
import type { ShelfBook } from '@/types/shelf'
import { getListBooks, isShelfListFilter } from '@/utils/shelf'

/** 목록 연도 기준: 읽기 시작한 날 (읽고 싶은 책은 날짜가 없어 '전체'에만 나옴) */
function getListYear(book: ShelfBook) {
  return book.startDate ? Number(book.startDate.slice(0, 4)) : null
}

/**
 * 읽는 중 상세: 책장 메인 오른쪽 목록 전체 (?filter=all|reading|want)
 * TODO: 시안(책장_읽는중 상세)의 연도 칩 기준이 정해지지 않아 읽기 시작한 날 기준으로 둠 (디자인 확인 필요)
 */
function ShelfListPage() {
  const goBack = useGoBack('/shelf')
  const { books, status, reload } = useShelf()
  const [searchParams, setSearchParams] = useSearchParams()
  const filterParam = searchParams.get('filter')
  const filter = isShelfListFilter(filterParam) ? filterParam : 'reading'
  const filteredBooks = getListBooks(books, filter)
  const years = [...new Set(filteredBooks.map(getListYear))]
    .filter((value) => value !== null)
    .sort((a, b) => b - a)
  const yearParam = Number(searchParams.get('year'))
  const year = years.includes(yearParam) ? yearParam : null
  const listBooks = year
    ? filteredBooks.filter((book) => getListYear(book) === year)
    : filteredBooks
  const title = SHELF_LIST_FILTERS.find((option) => option.value === filter)!.label

  const changeYear = (value: number) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set('year', String(value))
    else next.delete('year')
    setSearchParams(next, { replace: true })
  }

  if (status !== 'ready') {
    return (
      <LoadState
        status={status}
        loadingMessage="책장을 불러오고 있어요"
        errorMessage="책장을 불러오지 못했어요"
        onRetry={() => void reload()}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-surface-page">
      <main className="mx-auto flex w-full max-w-[1100px] flex-col gap-6 px-6 pt-6 pb-20 lg:px-10 lg:pt-[100px]">
        <div className="flex flex-col gap-6">
          <ShelfTitle as="h1" title={title} count={listBooks.length} onBack={goBack} />
          <ShelfChips
            label="연도"
            options={[
              { value: 0, label: '전체' },
              ...years.map((value) => ({ value, label: String(value) })),
            ]}
            value={year ?? 0}
            onChange={changeYear}
          />
        </div>
        {listBooks.length === 0 ? (
          <ShelfListEmpty />
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,128px)] gap-x-5 gap-y-4">
            {listBooks.map((book) => (
              <ShelfCoverCard key={book.id} book={book} />
            ))}
          </ul>
        )}
      </main>
      <ShelfMenuModalHost />
    </div>
  )
}

export default ShelfListPage
