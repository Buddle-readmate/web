import { Link } from 'react-router-dom'
import type { ShelfBook } from '@/types/shelf'
import { getSpineStyle, scaleSpine, TILTED_SPINE_SLOT } from '@/utils/shelf'

type BookSpineProps = {
  book: ShelfBook
  /** 책등 크기 비율 (모바일 내 책장 상세는 작게) */
  scale?: number
}

/** 책장에 꽂힌 책 한 권의 책등 (세로 제목). 기울어진 책은 왼쪽 책에 기댄 모양. 누르면 책장 상세 */
function BookSpine({ book, scale = 1 }: BookSpineProps) {
  const style = scaleSpine(getSpineStyle(book.id), scale)
  const isSmall = scale < 1
  // 누르면 책장 상세로 (작은 책등: 피그마 모바일 10px 글자, 위 여백 11)
  const spine = (
    <Link
      to={`/shelf/${book.id}`}
      className={`block overflow-hidden font-medium [text-orientation:sideways] [writing-mode:vertical-rl] ${isSmall ? 'rounded-t-[5px] pt-[11px] text-[10px]' : 'rounded-t-lg pt-4 text-w-body-m'} ${style.colorClassName}`}
      style={{ width: style.width, height: style.height, lineHeight: `${style.width}px` }}
    >
      <span className="block truncate">{book.title}</span>
    </Link>
  )

  if (!style.tilted) return <li className="shrink-0">{spine}</li>

  // 오른쪽 아래 모서리를 기준으로 8° 기울임. 왼쪽 아래 모서리가 내려가는 만큼(24 × sin 8° ≈ 3.3px) 올림
  return (
    <li
      className="relative shrink-0"
      style={{ width: Math.round(TILTED_SPINE_SLOT * scale), height: style.height }}
    >
      <span
        className="absolute right-0 origin-bottom-right -rotate-8"
        style={{ bottom: 3.3 * scale }}
      >
        {spine}
      </span>
    </li>
  )
}

export default BookSpine
