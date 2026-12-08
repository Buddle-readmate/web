import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import icBack from '@/assets/icons/ic-back.svg'
import AddToShelfModal from '@/components/book/AddToShelfModal'
import BookActions from '@/components/book/BookActions'
import BookInfo from '@/components/book/BookInfo'
import ShelfAddedToast from '@/components/book/ShelfAddedToast'
import NotFound from '@/components/shared/NotFound'
import { useGoBack } from '@/hooks/useGoBack'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { SEARCH_BOOKS_MOCK } from '@/mocks/search'
import { useShelfStore } from '@/stores/shelfStore'
import type { ShelfBook } from '@/types/shelf'

const TOAST_DURATION = 4000

/** 검색 상세: 책 정보 + 내 책장에 추가 / 교환독서방 만들기 */
function BookDetailPage() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  const goBack = useGoBack('/search')
  const modal = useOverlayParam('modal')
  const book = SEARCH_BOOKS_MOCK.find((item) => String(item.id) === bookId)
  const isOnShelf = useShelfStore((state) => state.books.some((item) => item.bookId === book?.id))
  const addBook = useShelfStore((state) => state.addBook)
  // TODO: 좋아요 API·기획 확정 전까지 화면 안에서만 켜고 끔
  const [isLiked, setIsLiked] = useState(false)
  const [isToastVisible, setIsToastVisible] = useState(false)
  const toastTimerRef = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(toastTimerRef.current), [])

  if (!book)
    return <NotFound message="책을 찾을 수 없어요" to="/search" label="검색으로 돌아가기" />

  const handleAdd = (shelfBook: Pick<ShelfBook, 'status' | 'startDate' | 'endDate'>) => {
    addBook({ bookId: book.id, ...shelfBook })
    modal.close()
    setIsToastVisible(true)
    window.clearTimeout(toastTimerRef.current)
    toastTimerRef.current = window.setTimeout(() => setIsToastVisible(false), TOAST_DURATION)
  }

  return (
    <div className="min-h-dvh bg-surface-page">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col px-6 pt-6 pb-10 lg:px-[100px] lg:pt-[100px] lg:pb-20">
        <header className="flex h-14 items-center">
          <button type="button" aria-label="뒤로" onClick={goBack}>
            <img src={icBack} alt="" className="size-7" />
          </button>
        </header>

        <main className="flex flex-col gap-10 pt-6">
          <BookInfo
            book={book}
            actions={
              <BookActions
                isLiked={isLiked}
                isOnShelf={isOnShelf}
                onToggleLike={() => setIsLiked((liked) => !liked)}
                onAddToShelf={() => modal.open('add-shelf')}
                // TODO: 교환독서방 만들기에 이 책을 미리 채워 넣는 기능은 방 만들기 API·기획 확정 후 연결
                onCreateRoom={() => navigate('/rooms/new')}
              />
            }
          />

          <hr className="h-[1.5px] border-0 bg-border-strong" />

          <section aria-labelledby="book-description" className="flex flex-col gap-6">
            <h2 id="book-description" className="text-w-head-m text-text-default">
              책 소개
            </h2>
            <p className="text-w-body-l whitespace-pre-line text-text-secondary">
              {book.description}
            </p>
          </section>
        </main>
      </div>

      {modal.value === 'add-shelf' && !isOnShelf && (
        <AddToShelfModal onAdd={handleAdd} onClose={modal.close} />
      )}
      {isToastVisible && <ShelfAddedToast />}
    </div>
  )
}

export default BookDetailPage
