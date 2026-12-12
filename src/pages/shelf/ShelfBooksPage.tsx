import { useSearchParams } from 'react-router-dom'
import Bookshelf from '@/components/shelf/Bookshelf'
import ShelfChips from '@/components/shelf/ShelfChips'
import ShelfTitle from '@/components/shelf/ShelfTitle'
import { useGoBack } from '@/hooks/useGoBack'
import { useShelfStore } from '@/stores/shelfStore'
import { getFinishedBooks, getFinishedYears } from '@/utils/shelf'

/** 내 책장 상세: 완독한 책 책장 전체 (연도 필터는 주소 ?year=에 저장) */
function ShelfBooksPage() {
  const goBack = useGoBack('/shelf')
  const books = useShelfStore((state) => state.books)
  const [searchParams, setSearchParams] = useSearchParams()
  const years = getFinishedYears(books)
  const yearParam = Number(searchParams.get('year'))
  const year = years.includes(yearParam) ? yearParam : null
  const finishedBooks = getFinishedBooks(books, year)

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
