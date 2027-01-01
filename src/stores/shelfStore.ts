import { create } from 'zustand'
import { createBook } from '@/api/books'
import {
  createShelfBook,
  deleteShelfBook,
  getShelf,
  updateShelfBook,
  type ShelfBookPatch,
} from '@/api/shelf'
import { useAuthStore } from '@/stores/authStore'
import type { SearchBook } from '@/types/search'
import type { ReadStatus, ShelfBook } from '@/types/shelf'

export type NewShelfBook = Omit<SearchBook, 'id'> & {
  pageCount: number
  status: ReadStatus
  /** 검색 결과 없이 직접 추가한 책 */
  custom?: boolean
}

/** 아직 저장 API가 없어 이번 접속에서만 보관하는 값 */
type LocalInfo = Partial<Pick<ShelfBook, 'isLiked' | 'currentPage'>>

type ShelfState = {
  books: ShelfBook[]
  status: 'loading' | 'ready' | 'error'
  localInfo: Record<string, LocalInfo>
  /** 책장 다시 불러오기 (실패해도 던지지 않음. 이미 불러온 책장이 있으면 그대로 보여줌) */
  load: () => Promise<void>
  addBook: (book: NewShelfBook) => Promise<void>
  updateBook: (id: string, patch: ShelfBookPatch) => Promise<void>
  removeBook: (id: string) => Promise<void>
  setLocalInfo: (id: string, info: LocalInfo) => void
}

const INITIAL = { books: [], status: 'loading' as const, localInfo: {} }

// 마지막 요청의 응답만 반영 (늦게 온 예전 응답이나 로그아웃 전 응답이 덮어쓰지 않게)
let lastRequestId = 0

// 책 등록은 됐는데 책장 담기가 실패했을 때, 다시 시도하면 같은 책을 또 등록하지 않게 기억
const registeredBookIds = new Map<string, number>()

export const useShelfStore = create<ShelfState>()((set, get) => ({
  ...INITIAL,
  load: async () => {
    const requestId = ++lastRequestId
    if (get().status === 'error') set({ status: 'loading' })
    try {
      const books = await getShelf()
      if (requestId !== lastRequestId) return
      set(({ localInfo }) => ({
        books: books.map((book) => ({ ...book, ...localInfo[book.id] })),
        status: 'ready',
      }))
    } catch {
      if (requestId === lastRequestId && get().status !== 'ready') set({ status: 'error' })
    }
  },
  addBook: async ({ pageCount, status, custom = false, bookId: knownBookId, ...book }) => {
    const key = JSON.stringify([custom, book.isbn, book.title, book.author])
    const bookId = knownBookId ?? registeredBookIds.get(key) ?? (await createBook(book, custom))
    registeredBookIds.set(key, bookId)
    await createShelfBook({ bookId, status, pageCount })
    registeredBookIds.delete(key)
    await get().load()
  },
  updateBook: async (id, patch) => {
    await updateShelfBook(id, patch)
    set(({ books, localInfo }) => ({
      books: books.map((book) => (book.id === id ? { ...book, ...patch } : book)),
      // 상태를 바꾸면 읽은 쪽수는 서버 값을 따름
      localInfo: patch.status
        ? { ...localInfo, [id]: { isLiked: localInfo[id]?.isLiked } }
        : localInfo,
    }))
    // 날짜·읽은 쪽수처럼 서버가 정하는 값까지 맞춤
    await get().load()
  },
  removeBook: async (id) => {
    await deleteShelfBook(id)
    // 책장 상세가 다른 화면으로 넘어가기 전에 '책을 찾을 수 없어요'가 비치지 않게 기다리지 않음
    void get()
      .load()
      .then(() => set(({ books }) => ({ books: books.filter((book) => book.id !== id) })))
  },
  setLocalInfo: (id, info) =>
    set(({ books, localInfo }) => ({
      books: books.map((book) => (book.id === id ? { ...book, ...info } : book)),
      localInfo: { ...localInfo, [id]: { ...localInfo[id], ...info } },
    })),
}))

// 로그아웃하면 다음 사용자에게 보이지 않게 비움
useAuthStore.subscribe((state, previous) => {
  if (!previous.accessToken || state.accessToken) return
  lastRequestId++
  registeredBookIds.clear()
  useShelfStore.setState(INITIAL)
})
