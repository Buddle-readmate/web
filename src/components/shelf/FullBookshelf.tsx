import shelfEndChakjjaki from '@/assets/illustrations/shelf-end-chakjjaki.svg'
import { useElementWidth } from '@/hooks/useElementWidth'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import type { ShelfBook } from '@/types/shelf'
import { MOBILE_SPINE_SCALE, packShelfRows } from '@/utils/shelf'
import BookSpine from './BookSpine'

// 마지막 칸 끝 '책장을 계속 채워보세요' 칸 폭 (피그마 내 책장 상세_2줄)
// 웹: 책과 간격 24 + 책짹이 247 + 간격 24 + 글자 208 / 모바일: 여백 4 + 책짹이 136 + 간격 12 + 글자 155 + 여백 4
const WEB_END_WIDTH = 24 + 247 + 24 + 208
const MOBILE_END_WIDTH = 311

/**
 * 내 책장 상세 책장 (책 전부를 책등으로 꽂음)
 * - 선반 폭에 맞춰 줄을 나누고, 마지막 칸 끝에 책짹이 + '책장을 계속 채워보세요'
 * - 모바일은 책등·선반을 작게 (피그마 M_책장_내책장 상세)
 */
function FullBookshelf({ books }: { books: ShelfBook[] }) {
  const [ref, width] = useElementWidth()
  const isWide = useMediaQuery('(width >= 64rem)')
  const scale = isWide ? 1 : MOBILE_SPINE_SCALE
  const { rows } =
    width === null
      ? { rows: [] }
      : packShelfRows(books, width, {
          scale,
          decorationWidth: isWide ? WEB_END_WIDTH : MOBILE_END_WIDTH,
        })

  return (
    <div ref={ref} className="flex w-full flex-col gap-3 lg:gap-9">
      {rows.map((row, index) => {
        const isLast = index === rows.length - 1
        // 책이 꽉 차서 마지막 칸이 책짹이만 있는 칸 (모바일 시안: 짧고 얇은 선반)
        const isEndOnly = row.length === 0
        return (
          <div key={index} className="flex flex-col">
            <div className={`flex items-end ${isEndOnly ? '' : 'h-[130px] lg:h-48'}`}>
              {row.length > 0 && (
                <ul className="flex items-end" aria-label={`책장 ${index + 1}번째 칸`}>
                  {row.map((book) => (
                    <BookSpine key={book.id} book={book} scale={scale} />
                  ))}
                </ul>
              )}
              {isLast && <ShelfEndMessage className={isEndOnly ? '' : 'lg:ml-6'} />}
            </div>
            <span
              className={`rounded-b-sm bg-brown-700 lg:h-3 lg:w-full ${isEndOnly ? 'h-1.5 w-full max-w-[311px] lg:max-w-none' : 'h-2 w-full'}`}
            />
          </div>
        )
      })}
    </div>
  )
}

/** 마지막 칸 끝 책짹이 + 안내 (모바일 311px보다 좁은 화면에서는 그림이 줄어듦) */
function ShelfEndMessage({ className = '' }: { className?: string }) {
  return (
    <div className={`flex min-w-0 items-end gap-3 px-1 lg:gap-6 lg:px-0 ${className}`}>
      <img
        src={shelfEndChakjjaki}
        alt=""
        width={247}
        height={161}
        className="h-auto w-[136px] min-w-0 shrink lg:w-[247px] lg:shrink-0"
      />
      <div className="flex flex-col gap-0.5 pb-3.5 whitespace-nowrap lg:gap-1 lg:pb-6">
        <p className="text-w-label-s text-text-secondary lg:text-w-head-m">
          책장을 계속 채워보세요
        </p>
        <p className="text-m-caption text-text-weak lg:text-w-body-l-medium lg:font-medium">
          읽은 책을 기록하면 이 칸에 꽂혀요
        </p>
      </div>
    </div>
  )
}

export default FullBookshelf
