import icBookRecord from '@/assets/icons/ic-book-record.svg'
import type { ShelfBook } from '@/types/shelf'

/** '0268쪽' (시안처럼 4자리로 맞춤) */
const formatPage = (page: number) => `${String(page).padStart(4, '0')}쪽`

type ReadingProgressCardProps = {
  book: ShelfBook
  onRecord: () => void
}

/**
 * 내 독서 진행 카드 (피그마 W/Card/Record)
 * - 완독 전: 남은 쪽수 + 오늘 읽은 페이지 기록 버튼
 * - 완독: 완독한 책이에요! (버튼 없음)
 */
function ReadingProgressCard({ book, onRecord }: ReadingProgressCardProps) {
  const isDone = book.status === 'done'
  const currentPage = isDone ? book.pageCount : Math.min(book.currentPage ?? 0, book.pageCount)
  const percent = book.pageCount > 0 ? (currentPage / book.pageCount) * 100 : 0

  return (
    <section
      aria-label="독서 진행"
      className="flex flex-col gap-8 rounded-[20px] bg-surface-green px-7 py-6"
    >
      <div className="flex flex-col gap-4 [word-break:keep-all] xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col">
          <p className="text-w-head-m text-text-default">
            {isDone
              ? '완독한 책이에요!'
              : `완독까지 ${book.pageCount - currentPage}페이지 남았어요!`}
          </p>
          <p className="text-w-body-l text-text-secondary">
            {isDone ? '모든 페이지를 다 읽었어요' : '오늘의 독서를 기록해보세요'}
          </p>
        </div>
        {!isDone && (
          <button
            type="button"
            onClick={onRecord}
            className="flex h-14 shrink-0 items-center justify-center gap-2 rounded-2xl bg-action-green text-w-label-m xl:w-[267px] text-text-contrast"
          >
            {/* 시안 아이콘 칸은 24px, 그림(27px)은 칸 밖으로 3px 넘침 */}
            <img src={icBookRecord} alt="" className="-mr-[3px] h-6 w-[27px] max-w-none" />
            오늘 읽은 페이지 기록
          </button>
        )}
      </div>
      <div className="flex items-center gap-5">
        <p className="shrink-0 text-w-label-l text-text-secondary-brown">
          <span className="text-text-green">{formatPage(currentPage)}</span> /{' '}
          {formatPage(book.pageCount)}
        </p>
        <div
          role="progressbar"
          aria-label="읽은 쪽수"
          aria-valuemin={0}
          aria-valuemax={book.pageCount}
          aria-valuenow={currentPage}
          className="h-4 flex-1 overflow-hidden rounded-full bg-surface-gray-light p-0.5"
        >
          {/* 0쪽이어도 시안처럼 점 하나는 보이게 최소 높이만큼 폭을 줌 */}
          <span
            className="block h-full min-w-3 rounded-full bg-border-green"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </section>
  )
}

export default ReadingProgressCard

type ReadingProgressSummaryProps = {
  book: ShelfBook
  className?: string
}

/** 모바일 책장 상세 진행 카드: 남은 쪽수 + 진행 막대 + 읽은 쪽수 · 퍼센트 */
export function ReadingProgressSummary({ book, className = '' }: ReadingProgressSummaryProps) {
  const isDone = book.status === 'done'
  const currentPage = isDone ? book.pageCount : Math.min(book.currentPage ?? 0, book.pageCount)
  const percent = book.pageCount > 0 ? Math.round((currentPage / book.pageCount) * 100) : 0

  return (
    <section
      aria-label="독서 진행"
      className={`flex flex-col gap-3 rounded-3xl bg-brown-100 px-5 py-4 ${className}`}
    >
      <p className="text-m-body-l/[26px] font-semibold tracking-[-0.4px] text-text-default">
        {isDone ? (
          '완독한 책이에요!'
        ) : (
          <>
            완독까지 <span className="text-text-green">{book.pageCount - currentPage}쪽</span>{' '}
            남았어요
          </>
        )}
      </p>
      <div
        role="progressbar"
        aria-label="읽은 쪽수"
        aria-valuemin={0}
        aria-valuemax={book.pageCount}
        aria-valuenow={currentPage}
        className="h-2 overflow-hidden rounded-full bg-surface-white"
      >
        {/* 0쪽이어도 시안처럼 점 하나는 보이게 */}
        <span
          className="block h-full min-w-2 rounded-full bg-action-green"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="flex justify-between text-caption tracking-[-0.3px]">
        <span className="font-medium text-text-weak-brown">
          {currentPage} / {book.pageCount}쪽
        </span>
        <span className="font-semibold text-green-600">{percent}%</span>
      </p>
    </section>
  )
}
