import { useCallback } from 'react'
import { getStories } from '@/api/stories'
import { useApiData } from '@/hooks/useApiData'

/** 방의 페이지별 이야기 */
export function useRoomStories(roomId: number) {
  const load = useCallback(() => getStories(roomId), [roomId])
  const { data, status, error, reload } = useApiData(load)
  // 목록은 있는데 다시 불러오기만 실패했는지
  const hasReloadFailed = data !== null && error !== null
  return { stories: data ?? [], status, hasReloadFailed, reload }
}
