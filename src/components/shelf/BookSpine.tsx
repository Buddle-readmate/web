import { Link } from 'react-router-dom'
import type { ShelfBook } from '@/types/shelf'
import { getSpineStyle, TILTED_SPINE_SLOT } from '@/utils/shelf'

/** 책장에 꽂힌 책 한 권의 책등 (세로 제목). 기울어진 책은 왼쪽 책에 기댄 모양. 누르면 책장 상세 */
function BookSpine({ book }: { book: ShelfBook }) {
  const style = getSpineStyle(book.id)
  // 누르면 책장 상세로
  const spine = (
    <Link
      to={`/shelf/${book.id}`}
      className={`block overflow-hidden rounded-t-lg pt-4 text-w-body-m font-medium [text-orientation:sideways] [writing-mode:vertical-rl] ${style.colorClassName}`}
      style={{ width: style.width, height: style.height, lineHeight: `${style.width}px` }}
    >
      <span className="block truncate">{book.title}</span>
    </Link>
  )

  if (!style.tilted) return <li className="shrink-0">{spine}</li>

  // 오른쪽 아래 모서리를 기준으로 8° 기울임. 왼쪽 아래 모서리가 내려가는 만큼(24 × sin 8° ≈ 3.3px) 올림
  return (
    <li className="relative shrink-0" style={{ width: TILTED_SPINE_SLOT, height: style.height }}>
      <span className="absolute right-0 bottom-[3.3px] origin-bottom-right -rotate-8">{spine}</span>
    </li>
  )
}

export default BookSpine
