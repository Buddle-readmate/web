import { Link } from 'react-router-dom'
import icBack from '@/assets/icons/ic-back.svg'
import icChevronRight from '@/assets/icons/ic-chevron-right.svg'

type ShelfTitleProps = {
  title: string
  count: number
  /** 있으면 제목 오른쪽 > 를 눌러 상세로 이동 (책장 메인) */
  to?: string
  /** 있으면 제목 왼쪽 뒤로가기 (상세 화면) */
  onBack?: () => void
  as?: 'h1' | 'h2'
}

/** '내 책장 28 >' 같은 큰 제목 + 개수 */
function ShelfTitle({ title, count, to, onBack, as: Heading = 'h2' }: ShelfTitleProps) {
  const text = (
    <>
      <span className="text-text-default">{title}</span>
      <span className="text-text-green">{count}</span>
    </>
  )

  return (
    <div className="flex items-center gap-2">
      {onBack && (
        <button type="button" aria-label="뒤로" onClick={onBack} className="-ml-1">
          <img src={icBack} alt="" className="size-7" />
        </button>
      )}
      <Heading className="text-w-head-l">
        {to ? (
          <Link to={to} className="flex items-center gap-2">
            {text}
            <img src={icChevronRight} alt="" className="-ml-1 size-7" />
          </Link>
        ) : (
          <span className="flex items-center gap-2">{text}</span>
        )}
      </Heading>
    </div>
  )
}

export default ShelfTitle
