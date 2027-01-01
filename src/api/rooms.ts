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

type NewRoom = {
  bookId: number
  name: string
  totalPages: number
  dailyGoal: number
  /** 숫자 4자리 */
  password: string
}

/** 방 만들기. 서버가 발급한 초대코드(6자리)를 돌려줌 */
export function createRoom({ bookId, name, totalPages, dailyGoal, password }: NewRoom) {
  return apiRequest<{ roomId: number; inviteCode: string }>('/rooms', {
    method: 'POST',
    body: { bookId, name, totalPage: totalPages, dailyGoalPage: dailyGoal, password },
  })
}

/** 초대코드와 비밀번호로 방 참여. 내 책장에 없는 책이면 서버가 책장에도 담음 */
export function joinRoom(inviteCode: string, password: string) {
  return apiRequest<{ roomId: number }>('/rooms/join', {
    method: 'POST',
    body: { inviteCode, password },
  })
}
