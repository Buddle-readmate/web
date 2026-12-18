import type { SearchBookDetail } from '@/types/search'
import { formatDotDate } from '@/utils/book'

type BookMetaListProps = {
  /** 검색한 책이면 전체 정보, 직접 추가한 책이면 쪽수만 */
  book: Partial<SearchBookDetail> & { pageCount: number }
  /** 모바일에서 작은 글자로 한 줄씩 (검색 상세 모바일 시안). lg 이상은 기본과 같음 */
  compact?: boolean
}

/** 책 정보 2열 목록 (카테고리 · 출간일 · 출판사 · ISBN · 페이지). 값이 없는 줄은 뺌 */
function BookMetaList({ book, compact = false }: BookMetaListProps) {
  const meta = [
    { label: '카테고리', value: book.category },
    { label: '출간일', value: book.publishedAt && formatDotDate(book.publishedAt) },
    { label: '출판사', value: book.publisher },
    { label: 'ISBN', value: book.isbn },
    { label: '페이지', value: `${book.pageCount}p` },
  ].filter((item) => item.value)

  return (
    <dl
      className={
        compact
          ? 'flex flex-col gap-y-1 text-m-caption font-medium lg:grid lg:grid-cols-2 lg:gap-y-4 lg:text-w-body-l-medium'
          : 'grid grid-cols-1 gap-y-4 text-w-body-l-medium font-medium sm:grid-cols-2'
      }
    >
      {meta.map(({ label, value }) => (
        <div key={label} className={`flex items-center ${compact ? 'gap-2 lg:gap-0' : ''}`}>
          <dt className={`shrink-0 text-text-weak ${compact ? 'w-13 lg:w-20' : 'w-20'}`}>
            {label}
          </dt>
          <dd className="text-text-secondary">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export default BookMetaList
