import { splitByQuery } from '@/utils/search'

type HighlightTextProps = {
  text: string
  query: string
  /** 일치하는 부분 색 (기본: 초록) */
  matchClassName?: string
}

/** 검색어와 일치하는 부분만 색을 바꿔 보여줌 */
function HighlightText({ text, query, matchClassName = 'text-text-green' }: HighlightTextProps) {
  return (
    <>
      {splitByQuery(text, query).map((part, index) =>
        part.match ? (
          <span key={index} className={matchClassName}>
            {part.text}
          </span>
        ) : (
          <span key={index}>{part.text}</span>
        ),
      )}
    </>
  )
}

export default HighlightText
