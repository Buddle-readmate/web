import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { SHELF_BOOKS_MOCK } from '@/mocks/shelf'
import type { ShelfBook } from '@/types/shelf'

type ShelfState = {
  books: ShelfBook[]
  addBook: (book: Omit<ShelfBook, 'id' | 'addedAt'>) => void
  updateBook: (id: string, patch: Partial<Omit<ShelfBook, 'id'>>) => void
  removeBook: (id: string) => void
}

// TODO: 책장 API 연동 전까지 내 책장에 추가한 책을 임시 보관
// 검색한 책을 다시 추가하면 새 정보로 바꾸고 맨 앞(최근 추가)으로 올림
export const useShelfStore = create<ShelfState>()(
  persist(
    (set) => ({
      books: SHELF_BOOKS_MOCK,
      addBook: (book) =>
        set((state) => {
          const addedAt = Date.now()
          const id = book.searchBookId ? `search-${book.searchBookId}` : `custom-${addedAt}`
          return {
            books: [{ ...book, id, addedAt }, ...state.books.filter((item) => item.id !== id)],
          }
        }),
      updateBook: (id, patch) =>
        set((state) => ({
          books: state.books.map((book) => (book.id === id ? { ...book, ...patch } : book)),
        })),
      removeBook: (id) => set((state) => ({ books: state.books.filter((book) => book.id !== id) })),
    }),
    { name: 'buddle-shelf-v2', storage: createJSONStorage(() => sessionStorage) },
  ),
)
