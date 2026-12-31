import { apiRequest } from '@/api/client'
import type { ReadStatus, ShelfBook } from '@/types/shelf'

type ReadingStatus = 'WANT_TO_READ' | 'READING' | 'FINISHED'

type ShelfItemResponse = {
  userBookId: number
  bookId: number
  title: string
  author: string
  coverImageUrl: string | null
  isCustom: boolean
  readingStatus: ReadingStatus
  currentPage: number | null
  totalPage: number
  startedAt: string | null
  finishedAt: string | null
}

type ShelfDetailResponse = {
  book: { isbn: string | null; publisher: string | null }
}

const TO_SERVER: Record<ReadStatus, ReadingStatus> = {
  want: 'WANT_TO_READ',
  reading: 'READING',
  done: 'FINISHED',
}

const FROM_SERVER: Record<ReadingStatus, ReadStatus> = {
  WANT_TO_READ: 'want',
  READING: 'reading',
  FINISHED: 'done',
}

/** 내 책장 전체 (상태·연도 필터는 화면에서 나눔) */
export async function getShelf(): Promise<ShelfBook[]> {
  const { books } = await apiRequest<{ books: ShelfItemResponse[] }>('/shelf')
  return books.map((item) => ({
    id: String(item.userBookId),
    bookId: item.bookId,
    title: item.title,
    author: item.author,
    coverUrl: item.coverImageUrl || undefined,
    isCustom: item.isCustom,
    status: FROM_SERVER[item.readingStatus],
    currentPage: item.currentPage ?? 0,
    pageCount: item.totalPage,
    startDate: item.startedAt ?? undefined,
    endDate: item.finishedAt ?? undefined,
  }))
}

/** 책장 책 상세에서만 오는 책 정보 */
export async function getShelfBookMeta(id: string) {
  const { book } = await apiRequest<ShelfDetailResponse>(`/shelf/${id}`)
  return { isbn: book.isbn || undefined, publisher: book.publisher || undefined }
}

export function createShelfBook(book: { bookId: number; status: ReadStatus; pageCount: number }) {
  return apiRequest<{ userBookId: number }>('/shelf', {
    method: 'POST',
    body: {
      bookId: book.bookId,
      readingStatus: TO_SERVER[book.status],
      totalPage: book.pageCount,
    },
  })
}

/** 바꿀 값만 보냄 (제목·저자는 직접 추가한 책만 바꿀 수 있음) */
export type ShelfBookPatch = Partial<Pick<ShelfBook, 'status' | 'pageCount' | 'title' | 'author'>>

export function updateShelfBook(id: string, { status, pageCount, title, author }: ShelfBookPatch) {
  return apiRequest<unknown>(`/shelf/${id}`, {
    method: 'PATCH',
    body: {
      readingStatus: status && TO_SERVER[status],
      totalPage: pageCount,
      title,
      author,
    },
  })
}

export function deleteShelfBook(id: string) {
  return apiRequest<null>(`/shelf/${id}`, { method: 'DELETE' })
}
