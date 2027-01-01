import { useCallback } from 'react'
import { getRoomDetail } from '@/api/rooms'
import { useApiData } from '@/hooks/useApiData'
import { useProfileStore } from '@/stores/profileStore'
import type { RoomDetail } from '@/types/room'

/** 교환독서방 상세 */
export function useRoom(roomId: number) {
  const myId = useProfileStore((state) => state.profile?.id)
  const load = useCallback(() => getRoomDetail(roomId), [roomId])
  const { data, setData, status, error, reload } = useApiData(load)

  const room: RoomDetail | null = data && myId !== undefined ? { ...data, myId } : null
  /** 방을 종료한 뒤 다시 불러오지 않고 바로 읽기 전용으로 */
  const markEnded = () => setData((prev) => prev && { ...prev, isEnded: true })
  return { room, status, error, reload, markEnded }
}
