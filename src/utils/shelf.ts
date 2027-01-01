import { SHELF_BOOKS_FILTERS } from '@/constants/shelf'
import type {
  ReadStatus,
  ShelfBook,
  ShelfBookAction,
  ShelfBooksFilter,
  ShelfListFilter,
} from '@/types/shelf'

// 책등 크기 (피그마 W/Shelf/Item 책장_메인 기준, 폭 × 높이)
const SPINE_SIZES = [
  { width: 44, height: 192 },
  { width: 24, height: 144 },
  { width: 32, height: 168 },
  { width: 28, height: 160 },
  { width: 39, height: 176 },
] as const

// 책등 색 (배경 + 제목 색). 시안(책장_메인)에 나온 비율대로 자주 쓰는 색을 여러 번 넣음
const RED = 'bg-book-red text-text-contrast'
const GREEN_LIGHT = 'bg-green-400 text-text-contrast'
const YELLOW = 'bg-book-yellow text-text-secondary'
const GREEN = 'bg-green-500 text-text-contrast'
const CREAM = 'bg-book-cream text-text-contrast'
const LIME = 'bg-book-lime text-text-contrast'
const SPINE_COLORS = [
  YELLOW,
  GREEN_LIGHT,
  RED,
  YELLOW,
  CREAM,
  GREEN_LIGHT,
  GREEN,
  RED,
  YELLOW,
  GREEN_LIGHT,
  CREAM,
  GREEN,
  RED,
  LIME,
] as const

/** 기울어진 책등이 차지하는 폭 (24px 책등을 8° 기울이면 약 44px) */
export const TILTED_SPINE_SLOT = 44
/** 책장 끝 책등 장식 칸 폭 */
export const SHELF_DECORATION_WIDTH = 128

export type SpineStyle = {
  width: number
  height: number
  colorClassName: string
  tilted: boolean
}

/** 같은 책은 항상 같은 모양이 되도록 id로 정하는 숫자 */
// FNV-1a + 섞기: 'mock-1', 'mock-2'처럼 비슷한 id도 모양이 고르게 흩어지게 함
function hashId(id: string) {
  let hash = 2166136261
  for (const char of id) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  hash ^= hash >>> 16
  hash = Math.imul(hash, 0x85ebca6b)
  hash ^= hash >>> 13
  return hash >>> 0
}

/**
 * 책등 모양 (크기·색·기울기)
 * TODO: 책마다 책등 모양을 정하는 기준이 없어 id로 고정 배정 (쪽수 등으로 정할지 디자인 확인 필요)
 */
export function getSpineStyle(id: string): SpineStyle {
  const hash = hashId(id)
  // 시안처럼 가끔 한 권씩 기울임 (기울인 책은 가장 얇은 24px)
  const tilted = hash % 9 === 0
  const size = tilted ? SPINE_SIZES[1] : SPINE_SIZES[hash % SPINE_SIZES.length]
  return {
    ...size,
    colorClassName: SPINE_COLORS[(hash >>> 4) % SPINE_COLORS.length],
    tilted,
  }
}

/** 모바일 내 책장 상세 책등 크기 비율 (피그마 M_책장_내책장 상세: 192px 책등 → 130px) */
export const MOBILE_SPINE_SCALE = 130 / 192

/** 비율만큼 줄인 책등 크기 */
export function scaleSpine(style: SpineStyle, scale: number): SpineStyle {
  if (scale === 1) return style
  return {
    ...style,
    width: Math.round(style.width * scale),
    height: Math.round(style.height * scale),
  }
}

export function getSpineSlotWidth(style: SpineStyle, scale = 1) {
  return Math.round((style.tilted ? TILTED_SPINE_SLOT : style.width) * scale)
}

/**
 * 책등을 선반 폭에 맞게 줄로 나누기 (마지막 줄 끝에는 장식 칸이 들어갈 자리를 남김)
 * maxRows가 있으면 그 줄 수까지만, scale은 책등 크기 비율, decorationWidth는 장식 칸 폭
 */
export function packShelfRows(
  books: ShelfBook[],
  rowWidth: number,
  {
    maxRows,
    scale = 1,
    decorationWidth = SHELF_DECORATION_WIDTH,
  }: { maxRows?: number; scale?: number; decorationWidth?: number } = {},
) {
  const rows: ShelfBook[][] = [[]]
  let used = 0
  for (const book of books) {
    const width = getSpineSlotWidth(getSpineStyle(book.id), scale)
    if (used + width > rowWidth && rows[rows.length - 1].length > 0) {
      rows.push([])
      used = 0
    }
    rows[rows.length - 1].push(book)
    used += width
  }
  // 장식 칸이 마지막 줄에 안 들어가면 새 줄
  const hasDecorationRoom = used + decorationWidth <= rowWidth
  const packed = hasDecorationRoom ? rows : [...rows, []]
  const limited = maxRows ? packed.slice(0, maxRows) : packed
  const showsDecoration = limited.length === packed.length
  return { rows: limited, showsDecoration }
}

/** 완독한 책 (책장에 책등으로 놓이는 책), 최근 완독 순 */
export function getFinishedBooks(books: ShelfBook[], year: number | null) {
  return books
    .filter((book) => book.status === 'done')
    .filter((book) => year === null || getYear(book.endDate) === year)
    .sort((a, b) => (b.endDate ?? '').localeCompare(a.endDate ?? ''))
}

/** 완독한 책들의 연도 목록 (최근 연도부터) */
export function getFinishedYears(books: ShelfBook[]) {
  const years = books
    .filter((book) => book.status === 'done' && book.endDate)
    .map((book) => getYear(book.endDate)!)
  return [...new Set(years)].sort((a, b) => b - a)
}

/**
 * 책장 상세에서 책이 속한 연도: 완독은 완독일, 읽는 중은 시작일
 * 읽고 싶은 책은 날짜가 없어 연도가 없음
 */
function getShelfBookYear(book: ShelfBook) {
  return getYear(book.status === 'done' ? book.endDate : book.startDate)
}

/**
 * 책장 상세 연도 선택지 (올해 + 책이 있는 연도, 최근 연도부터)
 * 기본 연도: 화면의 기본 상태(defaultFilter) 책이 있는 가장 최근 연도 (없으면 전체 책 기준, 책이 없으면 올해)
 */
export function getShelfYears(books: ShelfBook[], defaultFilter: ShelfBooksFilter = 'all') {
  const yearsOf = (list: ShelfBook[]) =>
    [...new Set(list.map(getShelfBookYear).filter((year) => year !== null))].sort((a, b) => b - a)
  const recordYears = yearsOf(books)
  const [filterYear] = yearsOf(
    books.filter((book) => defaultFilter === 'all' || book.status === defaultFilter),
  )
  const thisYear = new Date().getFullYear()
  const years = [...new Set([thisYear, ...recordYears])].sort((a, b) => b - a)
  return { years, recordYears, defaultYear: filterYear ?? recordYears[0] ?? thisYear }
}

/**
 * 책장 상세에 보여줄 책 (상태 필터 + 연도), 최근 날짜 순
 * TODO: 연도 기준 디자인 확인 필요. 날짜가 없는 읽고 싶은 책은 연도와 상관없이 보여줌
 */
export function getShelfBooks(books: ShelfBook[], filter: ShelfBooksFilter, year: number) {
  const dateOf = (book: ShelfBook) => (book.status === 'done' ? book.endDate : book.startDate) ?? ''
  return books
    .filter((book) => filter === 'all' || book.status === filter)
    .filter((book) => {
      const bookYear = getShelfBookYear(book)
      return bookYear === null || bookYear === year
    })
    .sort((a, b) => dateOf(b).localeCompare(dateOf(a)) || Number(b.id) - Number(a.id))
}

export function isShelfBooksFilter(value: string | null): value is ShelfBooksFilter {
  return SHELF_BOOKS_FILTERS.some((filter) => filter.value === value)
}

function getYear(date?: string) {
  return date ? Number(date.slice(0, 4)) : null
}

/** 오른쪽 목록 (읽는 중·읽고 싶은), 최근 추가 순 (추가한 날짜가 없어 나중에 생긴 id부터) */
export function getListBooks(books: ShelfBook[], filter: ShelfListFilter) {
  const statuses: ReadStatus[] = filter === 'all' ? ['reading', 'want'] : [filter]
  return books
    .filter((book) => statuses.includes(book.status))
    .sort((a, b) => Number(b.id) - Number(a.id))
}

export const isShelfBookAction = (value: string | null | undefined): value is ShelfBookAction =>
  value === 'record' || value === 'status' || value === 'edit' || value === 'delete'
