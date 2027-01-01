import type { StoreApi } from 'zustand'
import { useCreatedRoomStore } from '@/stores/createdRoomStore'
import { useProfileStore } from '@/stores/profileStore'
import { useReadingRecordStore } from '@/stores/readingRecordStore'
import { useRecentSearchStore } from '@/stores/recentSearchStore'
import { useRoomEditStore } from '@/stores/roomEditStore'
import { useRoomStoryStore } from '@/stores/roomStoryStore'
import { useThoughtStore } from '@/stores/thoughtStore'

const reset = <T>(store: StoreApi<T>) => store.setState(store.getInitialState(), true)

/**
 * 이 탭(sessionStorage)에 남은 기록과 이 기기에 저장한 프로필 책짹이(localStorage) 비우기
 * 같은 탭·기기에서 다른 사람이 로그인해도 이전 기록이 안 보이게 함
 * 책장(shelfStore)·교환독서방(roomStore)은 로그아웃을 구독해 스스로 비움. 여기서 불러오면 authStore와 순환 참조가 생겨 앱이 안 열림
 */
export function resetUserStores() {
  reset(useCreatedRoomStore)
  reset(useProfileStore)
  reset(useReadingRecordStore)
  reset(useRecentSearchStore)
  reset(useRoomEditStore)
  reset(useRoomStoryStore)
  reset(useThoughtStore)
}
