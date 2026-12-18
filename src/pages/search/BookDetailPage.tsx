import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import icBack from '@/assets/icons/ic-back.svg'
import AddToShelfModal from '@/components/book/AddToShelfModal'
import BookActions, { LikeButton } from '@/components/book/BookActions'
import BookInfo from '@/components/book/BookInfo'
import ShelfAddedToast from '@/components/book/ShelfAddedToast'
import NotFound from '@/components/shared/NotFound'
import { useGoBack } from '@/hooks/useGoBack'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { useTimedVisible } from '@/hooks/useTimedVisible'
import { SEARCH_BOOKS_MOCK } from '@/mocks/search'
import { useShelfStore } from '@/stores/shelfStore'
import { SHELF_TOAST_DURATION } from '@/constants/shelf'
import type { ReadingInfo } from '@/types/shelf'

/** 검색 상세: 책 정보 + 내 책장에 추가 / 교환독서방 만들기 */
function BookDetailPage() {
  const { bookId } = useParams()
  const navigate = useNavigate()
  const goBack = useGoBack('/search')
  const modal = useOverlayParam('modal')
  const book = SEARCH_BOOKS_MOCK.find((item) => String(item.id) === bookId)
  const isOnShelf = useShelfStore((state) =>
    state.books.some((item) => item.searchBookId === book?.id),
  )
  const addBook = useShelfStore((state) => state.addBook)
  // TODO: 좋아요 API·기획 확정 전까지 화면 안에서만 켜고 끔
  const [isLiked, setIsLiked] = useState(false)
  const toast = useTimedVisible(SHELF_TOAST_DURATION)
  const toggleLike = () => setIsLiked((liked) => !liked)

  if (!book)
    return <NotFound message="책을 찾을 수 없어요" to="/search" label="검색으로 돌아가기" />

  const handleAdd = (info: ReadingInfo) => {
    addBook({
      searchBookId: book.id,
      title: book.title,
      author: book.author,
      coverUrl: book.coverUrl,
      pageCount: book.pageCount,
      ...info,
    })
    modal.close()
    toast.show()
  }

  return (
    <div className="min-h-dvh bg-surface-page">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col px-6 pb-[212px] lg:px-[100px] lg:pt-[100px] lg:pb-20">
        <header className="flex h-14 items-center">
          <button type="button" aria-label="뒤로" onClick={goBack}>
            <img src={icBack} alt="" className="size-6 lg:size-7" />
          </button>
        </header>

        <main className="flex flex-col gap-7 pt-3 lg:gap-10 lg:pt-6">
          <BookInfo
            book={book}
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

          <hr className="hidden h-[1.5px] border-0 bg-border-strong lg:block" />

          <section aria-labelledby="book-description" className="flex flex-col gap-2 lg:gap-6">
            <h2 id="book-description" className="text-m-label-l text-text-default lg:text-w-head-m">
              책 소개
            </h2>
            <p className="text-m-body-l/6 whitespace-pre-line text-text-secondary lg:text-w-body-l">
              {book.description}
            </p>
          </section>
        </main>
      </div>

      {modal.value === 'add-shelf' && !isOnShelf && (
        <AddToShelfModal onAdd={handleAdd} onClose={modal.close} />
      )}
      {toast.isVisible && <ShelfAddedToast mobileBottomClassName="bottom-[188px]" />}
    </div>
  )
}

export default BookDetailPage
