import type { StoreApi } from 'zustand'
import { useCreatedRoomStore } from '@/stores/createdRoomStore'
import { useReadingRecordStore } from '@/stores/readingRecordStore'
import { useRecentSearchStore } from '@/stores/recentSearchStore'
import { useRoomEditStore } from '@/stores/roomEditStore'
import { useRoomStoryStore } from '@/stores/roomStoryStore'
import { useThoughtStore } from '@/stores/thoughtStore'

const reset = <T>(store: StoreApi<T>) => store.setState(store.getInitialState(), true)

/** 이 탭(sessionStorage)에 남은 기록 비우기. 같은 탭에서 다른 사람이 로그인해도 이전 기록이 안 보이게 함 */
export function resetUserStores() {
  reset(useCreatedRoomStore)
  reset(useReadingRecordStore)
  reset(useRecentSearchStore)
  reset(useRoomEditStore)
  reset(useRoomStoryStore)
  reset(useThoughtStore)
}
