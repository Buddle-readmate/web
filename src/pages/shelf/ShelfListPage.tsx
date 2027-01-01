import ShelfCoverCard from '@/components/shelf/ShelfCoverCard'
import ShelfDetailLayout from '@/components/shelf/ShelfDetailLayout'
import ShelfListEmpty from '@/components/shelf/ShelfListEmpty'
import ShelfMenuModalHost from '@/components/shelf/ShelfMenuModalHost'

/**
 * 읽는 중 상세: 표지 목록 전체 (피그마 책장_읽는중 상세 / M_책장_읽는중 상세)
 * - 하단 탭바가 있는 화면 (MainLayout)
 * - 독서 상태는 주소 ?filter= (없으면 읽는 중)
 */
function ShelfListPage() {
  return (
    <>
      <ShelfDetailLayout filterParam="filter" defaultFilter="reading" empty={<ShelfListEmpty />}>
        {(books) => (
          // 모바일: 시안 390px에서 98px 표지 3열, 폭이 넓어지면 열이 늘어남
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(84px,1fr))] gap-x-5 gap-y-[31px] px-1 pt-[17px] lg:grid-cols-[repeat(auto-fill,128px)] lg:gap-y-4 lg:p-0">
            {books.map((book) => (
              <ShelfCoverCard key={book.id} book={book} small />
            ))}
          </ul>
        )}
      </ShelfDetailLayout>
      <ShelfMenuModalHost />
    </>
  )
}

export default ShelfListPage
