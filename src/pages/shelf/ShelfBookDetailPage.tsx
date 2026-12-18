import { useId } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import icBack from '@/assets/icons/ic-back.svg'
import icBookEdit from '@/assets/icons/ic-book-edit.svg'
import icBookStatus from '@/assets/icons/ic-book-status.svg'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'
import icHeartOff from '@/assets/icons/ic-heart-off.svg'
import icHeartOn from '@/assets/icons/ic-heart-on.svg'
import icTrash from '@/assets/icons/ic-trash.svg'
import BookMetaList from '@/components/book/BookMetaList'
import ExchangeRecordList from '@/components/shelf/ExchangeRecordList'
import ReadingProgressCard from '@/components/shelf/ReadingProgressCard'
import ShelfBookModals from '@/components/shelf/ShelfBookModals'
import { isShelfBookAction } from '@/utils/shelf'
import ShelfDetailTabs, { type ShelfDetailTab } from '@/components/shelf/ShelfDetailTabs'
import ShelfMenu from '@/components/shelf/ShelfMenu'
import MaskIcon from '@/components/shared/MaskIcon'
import NotFound from '@/components/shared/NotFound'
import { READ_STATUS_OPTIONS } from '@/constants/shelf'
import { useGoBack } from '@/hooks/useGoBack'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { SEARCH_BOOKS_MOCK } from '@/mocks/search'
import { SHELF_EXCHANGE_MOCK } from '@/mocks/shelf'
import { useShelfStore } from '@/stores/shelfStore'

/** 책장 상세: 표지·제목 + 내 독서(진행·독서 상태·좋아요·메뉴·책 소개·책 정보) / 교환독서 탭 */
function ShelfBookDetailPage() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  const goBack = useGoBack('/shelf')
  const modal = useOverlayParam('modal')
  const [searchParams, setSearchParams] = useSearchParams()
  const panelId = useId()
  const book = useShelfStore((state) => state.books.find((item) => item.id === bookId))
  const updateBook = useShelfStore((state) => state.updateBook)

  if (!book) return <NotFound message="책을 찾을 수 없어요" to="/shelf" label="책장으로 돌아가기" />

  const tab: ShelfDetailTab = searchParams.get('tab') === 'exchange' ? 'exchange' : 'mine'
  const changeTab = (next: ShelfDetailTab) => {
    const params = new URLSearchParams(searchParams)
    if (next === 'mine') params.delete('tab')
    else params.set('tab', next)
    setSearchParams(params, { replace: true })
  }

  // 검색해서 추가한 책이면 책 소개·출판 정보도 보여줌 (직접 추가한 책은 쪽수만)
  const searchBook = SEARCH_BOOKS_MOCK.find((item) => item.id === book.searchBookId)
  // TODO: 교환독서 기록 API 연동되면 서버 데이터로 교체
  const exchangeRecords = SHELF_EXCHANGE_MOCK[book.id] ?? []
  const statusLabel = READ_STATUS_OPTIONS.find((option) => option.value === book.status)?.label

  const menuItems = [
    { label: '책 정보 수정', icon: icBookEdit, onSelect: () => modal.open('edit') },
    { label: '책장에서 삭제', icon: icTrash, onSelect: () => modal.open('delete') },
  ]

  return (
    <div className="min-h-dvh bg-surface-page">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col px-6 pt-6 pb-10 lg:px-[100px] lg:pt-[100px] lg:pb-20">
        <header className="flex h-14 items-center">
          <button type="button" aria-label="뒤로" onClick={goBack}>
            <img src={icBack} alt="" className="size-7" />
          </button>
        </header>

        <main className="flex flex-col gap-10 pt-6 lg:flex-row lg:gap-20">
          <section
            aria-labelledby="shelf-book-title"
            className="flex w-[280px] shrink-0 flex-col gap-5"
          >
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt=""
                width={280}
                height={391}
                className="h-[391px] w-[280px] rounded-3xl border-[1.5px] border-border-strong object-cover shadow-[0_2px_12px_0_rgb(0_0_0/0.06)]"
              />
            ) : (
              // 직접 추가한 책은 표지가 없어 책장 표지 카드처럼 빈 칸
              <div className="h-[391px] w-[280px] rounded-3xl border-[1.5px] border-border-strong bg-border-strong" />
            )}
            <div className="flex flex-col gap-1">
              <h1
                id="shelf-book-title"
                className="text-w-head-l [overflow-wrap:anywhere] text-text-default"
              >
                {book.title}
              </h1>
              <p className="text-w-label-l text-text-weak">{book.author}</p>
            </div>
          </section>

          <div className="flex min-w-0 flex-1 flex-col gap-8">
            <ShelfDetailTabs current={tab} onChange={changeTab} panelId={panelId} />

            <div id={panelId} role="tabpanel">
              {tab === 'exchange' ? (
                <ExchangeRecordList records={exchangeRecords} />
              ) : (
                <div className="flex flex-col gap-16">
                  <div className="flex flex-col gap-4">
                    <ReadingProgressCard book={book} onRecord={() => modal.open('record')} />
                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() => modal.open('status')}
                        className="flex h-14 min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl bg-action-white px-5"
                      >
                        <span className="flex items-center gap-2 text-w-label-l text-text-secondary">
                          <MaskIcon src={icBookStatus} className="size-6 bg-icon-secondary" />
                          독서 상태
                        </span>
                        <span className="flex items-center gap-1 text-w-body-l-medium font-medium text-text-weak">
                          {statusLabel}
                          <img src={icChevronRight} alt="" className="size-5" />
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-label="좋아요"
                        aria-pressed={Boolean(book.isLiked)}
                        onClick={() => updateBook(book.id, { isLiked: !book.isLiked })}
                        className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-action-white"
                      >
                        <img
                          src={book.isLiked ? icHeartOn : icHeartOff}
                          alt=""
                          className="size-6"
                        />
                      </button>
                      <ShelfMenu items={menuItems} variant="button" label="책 메뉴" />
                    </div>
                  </div>

                  {searchBook && (
                    <section
                      aria-labelledby="shelf-book-description"
                      className="flex flex-col gap-6"
                    >
                      <h2 id="shelf-book-description" className="text-w-head-m text-text-default">
                        책 소개
                      </h2>
                      <p className="text-w-body-l whitespace-pre-line text-text-secondary">
                        {searchBook.description}
                      </p>
                    </section>
                  )}

                  <section aria-labelledby="shelf-book-meta" className="flex flex-col gap-6">
                    <h2 id="shelf-book-meta" className="text-w-head-m text-text-default">
                      책 정보
                    </h2>
                    <BookMetaList book={{ ...searchBook, pageCount: book.pageCount }} />
                  </section>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {isShelfBookAction(modal.value) && (
        <ShelfBookModals
          book={book}
          action={modal.value}
          onClose={modal.close}
          onDeleted={() => navigate('/shelf', { replace: true })}
        />
      )}
    </div>
  )
}

export default ShelfBookDetailPage
