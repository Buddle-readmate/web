import { useEffect } from 'react'
import { useRoomStore } from '@/stores/roomStore'

/** 내 교환독서방 목록. 화면에 들어올 때마다 새로 불러오고, 그동안은 먼저 불러온 목록을 보여줌 */
export function useRooms() {
  const rooms = useRoomStore((state) => state.rooms)
  const status = useRoomStore((state) => state.status)
  const load = useRoomStore((state) => state.load)

  useEffect(() => {
    void load()
  }, [load])

  return { rooms, status, reload: load }
}
