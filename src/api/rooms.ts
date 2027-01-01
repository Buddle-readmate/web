import { apiRequest } from '@/api/client'
import type { RoomSummary } from '@/types/room'

type RoomItemResponse = {
  roomId: number
  name: string
  bookId: number
  bookTitle: string
  author: string
  coverImageUrl: string | null
  totalPage: number
  memberCount: number
  /** 멤버 평균 진행률 0~100 */
  progress: number
  roomsEnd: boolean
}

/** 내가 참여한 교환독서방 전체 (종료된 방 포함) */
export async function getRooms(): Promise<RoomSummary[]> {
  const { rooms } = await apiRequest<{ rooms: RoomItemResponse[] }>('/rooms')
  return rooms.map((room) => ({
    id: room.roomId,
    name: room.name,
    bookTitle: room.bookTitle,
    author: room.author,
    totalPages: room.totalPage,
    coverUrl: room.coverImageUrl || undefined,
    memberCount: room.memberCount,
    progress: room.progress,
    isDone: room.roomsEnd,
  }))
}
