import { useState } from 'react'
import { Link } from 'react-router-dom'
import icPlus from '@/assets/icons/ic-plus.svg'
import LoadState from '@/components/shared/LoadState'
import MaskIcon from '@/components/shared/MaskIcon'
import Bookshelf from '@/components/shelf/Bookshelf'
import ShelfChips from '@/components/shelf/ShelfChips'
import ShelfCoverCard from '@/components/shelf/ShelfCoverCard'
import ShelfListEmpty from '@/components/shelf/ShelfListEmpty'
import ShelfMenuModalHost from '@/components/shelf/ShelfMenuModalHost'
import ShelfTitle from '@/components/shelf/ShelfTitle'
import { SHELF_LIST_FILTERS } from '@/constants/shelf'
import { useShelf } from '@/hooks/useShelf'
import type { ShelfListFilter } from '@/types/shelf'
import { getFinishedBooks, getFinishedYears, getListBooks } from '@/utils/shelf'

// 책장 메인에 보여줄 최대 줄 수 (피그마 책장_메인_최대: 책장 3칸, 표지 3줄)
const MAX_SHELF_ROWS = 3
const MAX_LIST_BOOKS = 9

/**
 * 책장 메인
 * - 왼쪽: 완독한 책 책장 (연도 필터)
 * - 오른쪽: 읽는 중·읽고 싶은 표지 목록 (상태 필터) + 책 추가(검색) 버튼
 */
function ShelfPage() {
  const { books, status, reload } = useShelf()
  const [year, setYear] = useState<number | null>(null)
  const [filter, setFilter] = useState<ShelfListFilter>('reading')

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

  const finishedBooks = getFinishedBooks(books, year)
  const yearOptions = [
    { value: 0, label: '전체' },
    ...getFinishedYears(books).map((value) => ({ value, label: String(value) })),
  ]
  const listBooks = getListBooks(books, filter)
  // TODO: '전체' 필터일 때 제목 문구가 시안에 없어 칩 이름을 그대로 씀 (디자인 확인 필요)
  const listTitle = SHELF_LIST_FILTERS.find((option) => option.value === filter)!.label

  // 웹: 왼쪽 회색 칸이 화면 끝까지 이어지도록 탭바 여백(148px)을 각 칸 안으로 옮김
  return (
    <div className="flex flex-col lg:-mb-[148px] lg:min-h-dvh lg:flex-row">
      <h1 className="sr-only">책장</h1>

      <section className="flex flex-col gap-6 bg-surface-gray-light px-6 pt-6 pb-10 lg:flex-1 lg:pb-[148px] lg:pt-[100px] lg:pr-8 lg:pl-10 xl:pr-12 xl:pl-[100px]">
        <div className="flex flex-col gap-6">
          <ShelfTitle
            title="내 책장"
            count={finishedBooks.length}
            to={year ? `/shelf/books?year=${year}` : '/shelf/books'}
          />
          <ShelfChips
            label="완독 연도"
            options={yearOptions}
            value={year ?? 0}
            onChange={(value) => setYear(value || null)}
          />
        </div>
        <Bookshelf books={finishedBooks} maxRows={MAX_SHELF_ROWS} />
      </section>

      <section className="flex flex-col gap-6 px-6 pt-6 pb-10 lg:w-[504px] lg:pb-[148px] lg:pt-[100px] lg:pr-10 lg:pl-8 xl:w-[572px] xl:pr-[100px] xl:pl-12">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-6">
            <ShelfTitle
              title={listTitle}
              count={listBooks.length}
              to={`/shelf/list?filter=${filter}`}
            />
            <ShelfChips
              label="독서 상태"
              options={SHELF_LIST_FILTERS}
              value={filter}
              onChange={setFilter}
            />
          </div>
          <Link
            to="/search"
            aria-label="책 추가하기"
            className="flex size-16 shrink-0 items-center justify-center rounded-full bg-action-green drop-shadow-[0_0_9px_rgb(45_56_18/0.2)]"
          >
            <MaskIcon src={icPlus} className="size-10 bg-text-contrast" />
          </Link>
        </div>

        {listBooks.length === 0 ? (
          <ShelfListEmpty />
        ) : (
          <ul className="grid grid-cols-[repeat(auto-fill,128px)] gap-x-5 gap-y-4">
            {listBooks.slice(0, MAX_LIST_BOOKS).map((book) => (
              <ShelfCoverCard key={book.id} book={book} />
            ))}
          </ul>
        )}
      </section>
      <ShelfMenuModalHost />
    </div>
  )
}

export default ShelfPage
