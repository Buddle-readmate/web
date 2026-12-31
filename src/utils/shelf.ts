import { SHELF_LIST_FILTERS } from '@/constants/shelf'
import type { ReadStatus, ShelfBook, ShelfBookAction, ShelfListFilter } from '@/types/shelf'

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

export function getSpineSlotWidth(style: SpineStyle) {
  return style.tilted ? TILTED_SPINE_SLOT : style.width
}

/**
 * 책등을 선반 폭에 맞게 줄로 나누기 (마지막 줄 끝에는 책등 장식 칸이 들어갈 자리를 남김)
 * maxRows가 있으면 그 줄 수까지만
 */
export function packShelfRows(books: ShelfBook[], rowWidth: number, maxRows?: number) {
  const rows: ShelfBook[][] = [[]]
  let used = 0
  for (const book of books) {
    const width = getSpineSlotWidth(getSpineStyle(book.id))
    if (used + width > rowWidth && rows[rows.length - 1].length > 0) {
      rows.push([])
      used = 0
    }
    rows[rows.length - 1].push(book)
    used += width
  }
  // 장식 칸이 마지막 줄에 안 들어가면 새 줄
  const hasDecorationRoom = used + SHELF_DECORATION_WIDTH <= rowWidth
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

export function isShelfListFilter(value: string | null): value is ShelfListFilter {
  return SHELF_LIST_FILTERS.some((filter) => filter.value === value)
}

export const isShelfBookAction = (value: string | null | undefined): value is ShelfBookAction =>
  value === 'record' || value === 'status' || value === 'edit' || value === 'delete'
