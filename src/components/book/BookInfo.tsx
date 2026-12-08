import type { ReactNode } from 'react'
import type { SearchBookDetail } from '@/types/search'
import { formatDotDate } from '@/utils/book'

type BookInfoProps = {
  book: SearchBookDetail
  /** 아래쪽 버튼 줄 */
  actions: ReactNode
}

/** 책 상세 위쪽: 표지 + 제목·저자 + 책 정보 + 버튼 */
function BookInfo({ book, actions }: BookInfoProps) {
  const meta = [
    { label: '카테고리', value: book.category },
    { label: '출간일', value: formatDotDate(book.publishedAt) },
    { label: '출판사', value: book.publisher },
    { label: 'ISBN', value: book.isbn },
    { label: '페이지', value: `${book.pageCount}p` },
  ]

  return (
    <section aria-labelledby="book-title" className="flex flex-col gap-10 lg:flex-row lg:gap-20">
      <img
        src={book.coverUrl}
        alt=""
        width={280}
        height={391}
        className="h-[391px] w-[280px] shrink-0 rounded-3xl border-[1.5px] border-border-strong object-cover shadow-[0_2px_12px_0_rgb(0_0_0/0.06)]"
      />
      <div className="flex min-w-0 flex-1 flex-col gap-10">
        <div className="flex flex-1 flex-col justify-between gap-10">
          <div className="flex flex-col gap-2">
            <h1
              id="book-title"
              className="text-w-head-l [overflow-wrap:anywhere] text-text-default"
            >
              {book.title}
            </h1>
            <p className="text-w-label-l text-text-weak">{book.author}</p>
          </div>
          <dl className="grid grid-cols-1 gap-y-4 text-w-body-l font-medium sm:grid-cols-2">
            {meta.map(({ label, value }) => (
              <div key={label} className="flex items-center">
                <dt className="w-20 shrink-0 text-text-weak">{label}</dt>
                <dd className="text-text-secondary">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {actions}
      </div>
    </section>
  )
}

export default BookInfo
