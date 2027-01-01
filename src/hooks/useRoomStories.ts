import { useCallback } from 'react'
import { getStories } from '@/api/stories'
import { useApiData } from '@/hooks/useApiData'

/** 방의 페이지별 이야기 */
export function useRoomStories(roomId: number) {
  const load = useCallback(() => getStories(roomId), [roomId])
  const { data, status, reload } = useApiData(load)
  return { stories: data ?? [], status, reload }
}
