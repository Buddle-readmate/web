import { useEffect, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { getPageCount, searchBooks } from '@/api/books'
import icBack from '@/assets/icons/ic-back.svg'
import AddToShelfModal from '@/components/book/AddToShelfModal'
import BookActions, { LikeButton } from '@/components/book/BookActions'
import BookInfo from '@/components/book/BookInfo'
import ShelfAddedToast from '@/components/book/ShelfAddedToast'
import LoadState from '@/components/shared/LoadState'
import NotFound from '@/components/shared/NotFound'
import { SHELF_TOAST_DURATION } from '@/constants/shelf'
import { useGoBack } from '@/hooks/useGoBack'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { useShelf } from '@/hooks/useShelf'
import { useTimedVisible } from '@/hooks/useTimedVisible'
import { useShelfStore } from '@/stores/shelfStore'
import type { SearchBook } from '@/types/search'

/**
 * 검색 상세 주소 (/books/ISBN)
 * 책 한 권 조회 API가 없어서 검색 목록에서 넘겨받은 책을 쓰고, 주소로 바로 들어오면 ISBN으로 다시 검색
 */
function BookDetailPage() {
  const { bookId = '' } = useParams()
  const location = useLocation()
  const [book, setBook] = useState<SearchBook | null>(
    () => (location.state as { book?: SearchBook } | null)?.book ?? null,
  )
  const [status, setStatus] = useState<'loading' | 'error' | 'notFound'>('loading')
  const [attempt, setAttempt] = useState(0)
  const hasBook = book !== null

  useEffect(() => {
    if (hasBook) return
    let ignore = false
    searchBooks(bookId)
      .then(({ books }) => {
        if (ignore) return
        const found = books.find((item) => item.id === bookId)
        if (found) setBook(found)
        else setStatus('notFound')
      })
      .catch(() => {
        if (!ignore) setStatus('error')
      })
    return () => {
      ignore = true
    }
  }, [hasBook, bookId, attempt])

  if (book) return <BookDetail book={book} />
  if (status === 'notFound')
    return <NotFound message="책을 찾을 수 없어요" to="/search" label="검색으로 돌아가기" />
  return (
    <LoadState
      status={status}
      loadingMessage="책 정보를 불러오고 있어요"
      errorMessage="책 정보를 불러오지 못했어요"
      onRetry={() => {
        setStatus('loading')
        setAttempt((value) => value + 1)
      }}
    />
  )
}

/** 검색 상세: 책 정보 + 내 책장에 추가 / 교환독서방 만들기 */
function BookDetail({ book }: { book: SearchBook }) {
  const navigate = useNavigate()
  const goBack = useGoBack('/search')
  const modal = useOverlayParam('modal')
  const { books: shelfBooks } = useShelf()
  const addBook = useShelfStore((state) => state.addBook)
  // 책장 목록에는 ISBN이 없어서 표지 주소까지 같은 책을 같은 책으로 봄 (놓쳐도 서버가 중복 담기를 막음)
  const isOnShelf = shelfBooks.some((item) =>
    book.bookId !== undefined
      ? item.bookId === book.bookId
      : item.title === book.title && item.coverUrl === book.coverUrl,
  )
  // undefined: 조회 중, null: 쪽수 정보 없음 (책장에 담을 때 직접 입력)
  const [pageCount, setPageCount] = useState<number | null | undefined>(
    book.isbn ? undefined : null,
  )
  // TODO: 좋아요 API·기획 확정 전까지 화면 안에서만 켜고 끔
  const [isLiked, setIsLiked] = useState(false)
  const toast = useTimedVisible(SHELF_TOAST_DURATION)
  const toggleLike = () => setIsLiked((liked) => !liked)

  useEffect(() => {
    if (!book.isbn) return
    let ignore = false
    getPageCount(book.isbn)
      .catch(() => null)
      .then((value) => {
        if (!ignore) setPageCount(value)
      })
    return () => {
      ignore = true
    }
  }, [book.isbn])

  return (
    <div className="min-h-dvh bg-surface-page">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col px-6 pb-[212px] lg:px-[100px] lg:pt-[100px] lg:pb-20">
        <header className="flex h-14 items-center">
          <button type="button" aria-label="뒤로" onClick={goBack}>
            <img src={icBack} alt="" className="size-6 lg:size-7" />
          </button>
        </header>

        {/* TODO: 책 소개·카테고리·출간일은 검색 API 응답에 없어 뺌 (백엔드에서 주면 시안대로 추가) */}
        <main className="flex flex-col gap-7 pt-3 lg:gap-10 lg:pt-6">
          <BookInfo
            book={{ ...book, pageCount: pageCount ?? undefined }}
            likeButton={
              <LikeButton isLiked={isLiked} onToggleLike={toggleLike} className="flex lg:hidden" />
            }
            actions={
              <BookActions
                isLiked={isLiked}
                isOnShelf={isOnShelf}
                onToggleLike={toggleLike}
                onAddToShelf={() => modal.open('add-shelf')}
                // TODO: 교환독서방 만들기에 이 책을 미리 채워 넣는 기능은 방 만들기 API·기획 확정 후 연결
                onCreateRoom={() => navigate('/rooms/new')}
              />
            }
          />
        </main>
      </div>

      {modal.value === 'add-shelf' && (
        <AddToShelfModal
          pageCount={pageCount}
          onAdd={({ status, pageCount: pages }) =>
            addBook({ ...toNewBook(book), status, pageCount: pages })
          }
          onAdded={() => {
            modal.close()
            toast.show()
          }}
          onClose={modal.close}
        />
      )}
      {toast.isVisible && <ShelfAddedToast mobileBottomClassName="bottom-[188px]" />}
    </div>
  )
}

function toNewBook({ bookId, isbn, title, author, publisher, coverUrl }: SearchBook) {
  return { bookId, isbn, title, author, publisher, coverUrl }
}

export default BookDetailPage
