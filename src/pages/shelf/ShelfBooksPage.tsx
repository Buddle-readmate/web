import RoomEmptyState from '@/components/room/RoomEmptyState'
import FullBookshelf from '@/components/shelf/FullBookshelf'
import ShelfDetailLayout from '@/components/shelf/ShelfDetailLayout'

/**
 * 내 책장 상세: 책장 전체 (피그마 책장_내책장 상세 / M_책장_내책장 상세)
 * - 하단 탭바가 있는 화면 (MainLayout)
 * - 독서 상태는 주소 ?status=
 */
function ShelfBooksPage() {
  return (
    <ShelfDetailLayout
      title="내 책장"
      filterParam="status"
      defaultFilter="all"
      empty={
        <RoomEmptyState
          title="아직 읽은 책이 없어요"
          description="책을 검색하고 나의 독서를 기록해보세요"
          smallDescription
          className="pt-[140px] lg:py-[136px]"
        />
      }
    >
      {(books) => <FullBookshelf books={books} />}
    </ShelfDetailLayout>
  )
}

export default ShelfBooksPage
