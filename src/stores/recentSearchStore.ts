import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { RecentSearch } from '@/types/search'

const MAX_RECENT_SEARCHES = 10

type RecentSearchState = {
  recentSearches: RecentSearch[]
  addRecentSearch: (query: string) => void
  removeRecentSearch: (query: string) => void
  clearRecentSearches: () => void
}

// TODO: 최근 검색어를 서버에 저장하게 되면 API로 교체
// 같은 검색어는 맨 위로 올리고, 최근 것부터 최대 10개까지 보관
export const useRecentSearchStore = create<RecentSearchState>()(
  persist(
    (set) => ({
      recentSearches: [],
      addRecentSearch: (query) =>
        set((state) => ({
          recentSearches: [
            { query, searchedAt: Date.now() },
            ...state.recentSearches.filter((item) => item.query !== query),
          ].slice(0, MAX_RECENT_SEARCHES),
        })),
      removeRecentSearch: (query) =>
        set((state) => ({
          recentSearches: state.recentSearches.filter((item) => item.query !== query),
        })),
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    { name: 'buddle-recent-searches', storage: createJSONStorage(() => sessionStorage) },
  ),
)
