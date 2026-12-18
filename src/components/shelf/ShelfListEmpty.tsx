import { Link } from 'react-router-dom'

/** 오른쪽 목록이 비었을 때 (피그마 책장_메인_최소) */
function ShelfListEmpty() {
  return (
    <div className="flex flex-col items-center gap-5 py-[72px] text-center">
      <div className="flex flex-col gap-1">
        <p className="text-w-head-m text-text-secondary">아직 읽은 책이 없어요</p>
        <p className="text-w-body-l-medium font-medium text-text-weak">
          책을 검색하고 나의 독서를 기록해보세요
        </p>
      </div>
      <Link
        to="/search"
        className="flex h-12 w-[156px] items-center justify-center rounded-2xl bg-action-green text-w-label-l text-text-contrast"
      >
        책 추가하기
      </Link>
    </div>
  )
}

export default ShelfListEmpty
