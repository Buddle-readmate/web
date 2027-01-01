import { apiRequest } from '@/api/client'
import { toProfileId, type ProfileImage } from '@/api/users'
import { PROFILE_IMAGES } from '@/constants/profile'
import type { RoomDetail, RoomInvite, RoomSummary } from '@/types/room'
import { toPageRanges } from '@/utils/room'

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

type RoomDetailResponse = {
  roomId: number
  name: string
  isOwner: boolean
  roomsEnd: boolean
  bookId: number
  bookTitle: string
  author: string
  coverImageUrl: string | null
  totalPage: number
  dailyGoalPage: number
  members: {
    userId: number
    /** 가입을 안 마친 회원이면 null */
    nickname: string | null
    profileImage: ProfileImage | null
    currentPage: number
  }[]
}

/** 방 정보와 멤버별 읽은 쪽수 (참여한 방만) */
export async function getRoomDetail(roomId: number): Promise<Omit<RoomDetail, 'myId'>> {
  const room = await apiRequest<RoomDetailResponse>(`/rooms/${roomId}`)
  return {
    id: room.roomId,
    name: room.name,
    bookTitle: room.bookTitle,
    author: room.author,
    totalPages: room.totalPage,
    coverUrl: room.coverImageUrl || undefined,
    isHost: room.isOwner,
    isEnded: room.roomsEnd,
    dailyGoal: room.dailyGoalPage,
    members: room.members.map((member) => ({
      id: member.userId,
      nickname: member.nickname ?? '알 수 없음',
      avatarUrl: PROFILE_IMAGES[toProfileId(member.profileImage)].avatar,
      readPage: member.currentPage,
    })),
    pageRanges: toPageRanges(room.totalPage),
  }
}

/** 초대코드와 비밀번호 (방장만, 진행 중인 방만 볼 수 있음) */
export async function getRoomInvite(roomId: number): Promise<RoomInvite> {
  const { inviteCode, password } = await apiRequest<RoomInvite>(`/rooms/${roomId}/settings`)
  return { inviteCode, password }
}

/** 방 종료 (방장만). 기록은 남고 읽기 전용이 됨 */
export function endRoom(roomId: number) {
  return apiRequest<{ roomId: number; roomsEnd: boolean }>(`/rooms/${roomId}/end`, {
    method: 'PATCH',
  })
}
