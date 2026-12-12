import type { SearchBook } from '@/types/search'

const normalize = (value: string) => value.trim().toLocaleLowerCase()

/** 글자 안에 검색어가 들어 있는지 (대소문자 무시) */
export function includesQuery(text: string, query: string) {
  const keyword = normalize(query)
  return keyword !== '' && text.toLocaleLowerCase().includes(keyword)
}

/**
 * 검색어와 일치하는 부분을 나눔 (일치 부분 강조용)
 * 예) ('혼모노 투자법', '혼모') → [{ text: '혼모', match: true }, { text: '노 투자법', match: false }]
 */
export function splitByQuery(text: string, query: string) {
  const keyword = normalize(query)
  const index = keyword ? text.toLocaleLowerCase().indexOf(keyword) : -1
  if (index < 0) return [{ text, match: false }]
  return [
    { text: text.slice(0, index), match: false },
    { text: text.slice(index, index + keyword.length), match: true },
    { text: text.slice(index + keyword.length), match: false },
  ].filter((part) => part.text !== '')
}

/** 검색 결과: 제목 일치(책) / 저자 일치(작가) / 둘 중 하나라도 일치(전체) */
export function searchBooks(books: SearchBook[], query: string) {
  const byTitle = books.filter((book) => includesQuery(book.title, query))
  const byAuthor = books.filter((book) => includesQuery(book.author, query))
  const all = books.filter((book) => byTitle.includes(book) || byAuthor.includes(book))
  return { all, title: byTitle, author: byAuthor }
}

/** 입력 중 추천 검색어: 제목에 입력한 글자가 들어 있는 책 제목 */
export function getSuggestions(books: SearchBook[], query: string, limit = 10) {
  return books
    .filter((book) => includesQuery(book.title, query))
    .map((book) => book.title)
    .slice(0, limit)
}

/** 최근 검색어 날짜 표시 (MM.DD) */
export function formatSearchDate(timestamp: number) {
  const date = new Date(timestamp)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${month}.${day}`
}
