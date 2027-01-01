import { useEffect, useRef, type ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import icBack from '@/assets/icons/ic-back.svg'
import icPlus from '@/assets/icons/ic-plus.svg'
import YearSelectButton from '@/components/my/YearSelectButton'
import YearSelectSheet from '@/components/my/YearSelectSheet'
import LoadState from '@/components/shared/LoadState'
import MaskIcon from '@/components/shared/MaskIcon'
import ShelfChips from '@/components/shelf/ShelfChips'
import { SHELF_BOOKS_FILTERS } from '@/constants/shelf'
import { useGoBack } from '@/hooks/useGoBack'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { useShelf } from '@/hooks/useShelf'
import type { ShelfBook, ShelfBooksFilter } from '@/types/shelf'
import { getShelfBooks, getShelfYears, isShelfBooksFilter } from '@/utils/shelf'

type ShelfDetailLayoutProps = {
  /** 화면 제목 (없으면 고른 독서 상태 이름: '읽는 중 45') */
  title?: string
  /** 독서 상태를 담는 주소 값 이름 (?status= / ?filter=) */
  filterParam: string
  /** 주소에 값이 없을 때 독서 상태 */
  defaultFilter: ShelfBooksFilter
  /** 고른 상태·연도의 책이 없을 때 */
  empty: ReactNode
  children: (books: ShelfBook[]) => ReactNode
}

/**
 * 책장 상세 화면 공통 틀 (내 책장 상세 · 읽는 중 상세)
 * 제목 + 독서 상태 칩 + 연도 선택 + 책 추가
 * - 연도는 ?year= (없으면 기본 상태의 책이 있는 가장 최근 연도)
 */
function ShelfDetailLayout({
  title,
  filterParam,
  defaultFilter,
  empty,
  children,
}: ShelfDetailLayoutProps) {
  const goBack = useGoBack('/shelf')
  const { books, status, reload } = useShelf()
  const [searchParams, setSearchParams] = useSearchParams()
  const sheet = useOverlayParam('sheet')
  // 시트에서 고른 연도: 시트가 닫혀 주소가 돌아온 뒤에 ?year=로 저장 (책 상세 갔다 와도 유지)
  const pendingYear = useRef<number | null>(null)

  const { years, recordYears, defaultYear } = getShelfYears(books, defaultFilter)
  const yearParam = Number(searchParams.get('year'))
  const year = years.includes(yearParam) ? yearParam : defaultYear
  const filterValue = searchParams.get(filterParam)
  const filter = isShelfBooksFilter(filterValue) ? filterValue : defaultFilter
  const shelfBooks = getShelfBooks(books, filter, year)
  const heading = title ?? SHELF_BOOKS_FILTERS.find((option) => option.value === filter)!.label

  useEffect(() => {
    if (pendingYear.current === null || searchParams.has('sheet')) return
    const params = new URLSearchParams(searchParams)
    params.set('year', String(pendingYear.current))
    pendingYear.current = null
    setSearchParams(params, { replace: true })
  }, [searchParams, setSearchParams])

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

  const changeFilter = (next: ShelfBooksFilter) => {
    const params = new URLSearchParams(searchParams)
    if (next === defaultFilter) params.delete(filterParam)
    else params.set(filterParam, next)
    setSearchParams(params, { replace: true })
  }

  return (
    <>
      {/* 모바일: 뒤로 + 제목 + 책 추가 */}
      <header className="flex h-14 items-center gap-2 pr-6 pl-4 lg:hidden">
        <button type="button" aria-label="뒤로" onClick={goBack}>
          <img src={icBack} alt="" className="size-6" />
        </button>
        <h1 className="flex flex-1 items-center gap-1.5 text-m-head-m">
          <span className="text-text-default">{heading}</span>
          <span className="text-text-green">{shelfBooks.length}</span>
        </h1>
        <Link
          to="/search"
          className="flex items-center gap-1 rounded-full bg-action-green py-[7px] pr-3 pl-2.5 text-caption font-semibold text-text-contrast"
        >
          <MaskIcon src={icPlus} className="size-3.5 bg-text-contrast" />책 추가
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-[1096px] flex-col gap-3 px-6 pt-1 lg:gap-6 lg:px-10 lg:pt-[100px]">
        <div className="flex flex-col gap-6">
          {/* 웹: 뒤로 + 제목 */}
          <div className="hidden items-center gap-3 lg:flex">
            <button type="button" aria-label="뒤로" onClick={goBack}>
              <img src={icBack} alt="" className="size-7" />
            </button>
            <h1 className="flex items-center gap-2 text-w-head-l">
              <span className="text-text-default">{heading}</span>
              <span className="text-text-green">{shelfBooks.length}</span>
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1">
              <ShelfChips
                label="독서 상태"
                options={SHELF_BOOKS_FILTERS}
                value={filter}
                onChange={changeFilter}
                small
              />
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <YearSelectButton year={year} onClick={() => sheet.open('year')} small />
              <Link
                to="/search"
                className="hidden h-11 items-center gap-1.5 rounded-xl bg-action-green pr-[18px] pl-4 text-w-body-l-medium font-medium text-text-contrast lg:flex"
              >
                <MaskIcon src={icPlus} className="size-[18px] bg-text-contrast" />책 추가하기
              </Link>
            </div>
          </div>
        </div>

        {shelfBooks.length === 0 ? empty : children(shelfBooks)}
      </main>

      {sheet.value === 'year' && (
        <YearSelectSheet
          years={years.map((value) => ({ year: value, hasRecords: recordYears.includes(value) }))}
          selected={year}
          onSelect={(next) => {
            pendingYear.current = next
            sheet.close()
          }}
          onClose={sheet.close}
        />
      )}
    </>
  )
}

export default ShelfDetailLayout
