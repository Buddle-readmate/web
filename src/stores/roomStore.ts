import { create } from 'zustand'
import { getRooms } from '@/api/rooms'
import { useAuthStore } from '@/stores/authStore'
import type { RoomSummary } from '@/types/room'

type RoomState = {
  rooms: RoomSummary[]
  status: 'loading' | 'ready' | 'error'
  /** 방 목록 다시 불러오기 (실패해도 던지지 않음. 이미 불러온 목록이 있으면 그대로 보여줌) */
  load: () => Promise<void>
}

const INITIAL = { rooms: [], status: 'loading' as const }

// 마지막 요청의 응답만 반영 (늦게 온 예전 응답이나 로그아웃 전 응답이 덮어쓰지 않게)
let lastRequestId = 0

export const useRoomStore = create<RoomState>()((set, get) => ({
  ...INITIAL,
  load: async () => {
    const requestId = ++lastRequestId
    if (get().status === 'error') set({ status: 'loading' })
    try {
      const rooms = await getRooms()
      if (requestId === lastRequestId) set({ rooms, status: 'ready' })
    } catch {
      if (requestId === lastRequestId && get().status !== 'ready') set({ status: 'error' })
    }
  },
}))

// 로그아웃하면 다음 사용자에게 보이지 않게 비움
useAuthStore.subscribe((state, previous) => {
  if (!previous.accessToken || state.accessToken) return
  lastRequestId++
  useRoomStore.setState(INITIAL)
})
