import { useElementWidth } from '@/hooks/useElementWidth'
import type { ShelfBook } from '@/types/shelf'
import { packShelfRows, SHELF_DECORATION_WIDTH } from '@/utils/shelf'
import BookSpine from './BookSpine'
import ShelfSpines from './ShelfSpines'

type BookshelfProps = {
  books: ShelfBook[]
  /** 보여줄 최대 줄 수 (책장 메인: 3줄, 내 책장 상세: 전부) */
  maxRows?: number
}

/**
 * 완독한 책을 책등으로 꽂은 책장
 * - 선반 폭에 맞춰 줄을 나누고, 마지막 줄 끝에 책등 장식
 * - 책이 없으면 책등 장식 + 안내 (피그마 책장_메인_최소)
 */
function Bookshelf({ books, maxRows }: BookshelfProps) {
  const [ref, width] = useElementWidth()
  const { rows, showsDecoration } =
    width === null ? { rows: [], showsDecoration: false } : packShelfRows(books, width, maxRows)

  return (
    <div ref={ref} className="flex w-full flex-col gap-9">
      {books.length === 0 ? (
        <div className="flex flex-col">
          <div className="flex items-end gap-5">
            <div aria-hidden className="relative h-48 w-32 shrink-0 overflow-hidden">
              <ShelfSpines />
            </div>
            <div className="flex h-48 flex-1 flex-col justify-end gap-1 py-6">
              <p className="text-w-head-m text-text-secondary">아직 읽은 책이 없어요</p>
              <p className="text-w-body-l font-medium text-text-weak">
                책을 검색하고 나의 독서를 기록해보세요
              </p>
            </div>
          </div>
          <span className="h-3 w-full rounded-b-sm bg-brown-700" />
        </div>
      ) : (
        rows.map((row, index) => (
          <div key={index} className="flex flex-col">
            <div className="flex h-48 items-end">
              {/* TODO: 책등을 누르면 책장 상세로 이동 (책장 상세 작업 때 연결) */}
              <ul className="flex items-end" aria-label={`책장 ${index + 1}번째 칸`}>
                {row.map((book) => (
                  <BookSpine key={book.id} book={book} />
                ))}
              </ul>
              {showsDecoration && index === rows.length - 1 && (
                <div
                  aria-hidden
                  className="relative h-48 shrink-0 overflow-hidden"
                  style={{ width: SHELF_DECORATION_WIDTH }}
                >
                  <ShelfSpines />
                </div>
              )}
            </div>
            <span className="h-3 w-full rounded-b-sm bg-brown-700" />
          </div>
        ))
      )}
    </div>
  )
}

export default Bookshelf
