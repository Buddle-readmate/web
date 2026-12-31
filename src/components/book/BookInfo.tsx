import type { ReactNode } from 'react'
import type { SearchBook } from '@/types/search'
import BookMetaList from './BookMetaList'

type BookInfoProps = {
  book: SearchBook & { pageCount?: number }
  /** 모바일에서 제목 옆에 두는 좋아요 버튼 */
  likeButton: ReactNode
  /** 버튼 줄 (모바일은 화면 아래 고정) */
  actions: ReactNode
}

/** 책 상세 위쪽: 표지 + 제목·저자 + 책 정보 + 버튼 */
function BookInfo({ book, likeButton, actions }: BookInfoProps) {
  return (
    <section aria-labelledby="book-title" className="flex gap-4 lg:gap-20">
      {book.coverUrl ? (
        <img
          src={book.coverUrl}
          alt=""
          width={280}
          height={391}
          className="h-[164px] w-28 shrink-0 rounded-xl border-[1.5px] border-border-strong object-cover lg:h-[391px] lg:w-[280px] lg:rounded-3xl lg:shadow-[0_2px_12px_0_rgb(0_0_0/0.06)]"
        />
      ) : (
        <div className="h-[164px] w-28 shrink-0 rounded-xl border-[1.5px] border-border-strong bg-border-strong lg:h-[391px] lg:w-[280px] lg:rounded-3xl" />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-10">
        <div className="flex flex-1 flex-col justify-between gap-3 lg:gap-10">
          <div className="flex items-start gap-2">
            <div className="flex min-w-0 flex-1 flex-col lg:gap-2">
              <h1
                id="book-title"
                className="text-m-head-m [overflow-wrap:anywhere] text-text-default lg:text-w-head-l"
              >
                {book.title}
              </h1>
              <p className="text-m-body-m font-medium text-text-weak lg:text-w-label-l">
                {book.author}
              </p>
            </div>
            {likeButton}
          </div>
          <BookMetaList book={book} compact />
        </div>
        {actions}
      </div>
    </section>
  )
}

export default BookInfo
