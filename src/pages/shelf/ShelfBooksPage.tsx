import { useSearchParams } from 'react-router-dom'
import LoadState from '@/components/shared/LoadState'
import Bookshelf from '@/components/shelf/Bookshelf'
import ShelfChips from '@/components/shelf/ShelfChips'
import ShelfTitle from '@/components/shelf/ShelfTitle'
import { useGoBack } from '@/hooks/useGoBack'
import { useShelf } from '@/hooks/useShelf'
import { getFinishedBooks, getFinishedYears } from '@/utils/shelf'

/** 내 책장 상세: 완독한 책 책장 전체 (연도 필터는 주소 ?year=에 저장) */
function ShelfBooksPage() {
  const goBack = useGoBack('/shelf')
  const { books, status, reload } = useShelf()
  const [searchParams, setSearchParams] = useSearchParams()
  const years = getFinishedYears(books)
  const yearParam = Number(searchParams.get('year'))
  const year = years.includes(yearParam) ? yearParam : null
  const finishedBooks = getFinishedBooks(books, year)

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
          <ShelfTitle as="h1" title="내 책장" count={finishedBooks.length} onBack={goBack} />
          <ShelfChips
            label="완독 연도"
            options={[
              { value: 0, label: '전체' },
              ...years.map((value) => ({ value, label: String(value) })),
            ]}
            value={year ?? 0}
            onChange={(value) =>
              setSearchParams(value ? { year: String(value) } : {}, { replace: true })
            }
          />
        </div>
        <Bookshelf books={finishedBooks} />
      </main>
    </div>
  )
}

export default ShelfBooksPage
