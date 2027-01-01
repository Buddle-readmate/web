import type { ReadStatus } from '@/types/shelf'

/** 교환독서 목록 필터: 전체 / 참여중 / 완독 */
export type RoomFilter = 'all' | 'reading' | 'done'

export type RoomSummary = {
  id: number
  name: string
  bookTitle: string
  author: string
  totalPages: number
  coverUrl?: string
  memberCount: number
  /** 0~100 */
  progress: number
  /** 종료된 방 */
  isDone: boolean
}

export type MemberProfile = {
  id: number
  nickname: string
  avatarUrl?: string
}

export type RoomMember = MemberProfile & {
  /** 지금까지 읽은 쪽수 */
  readPage: number
}

export type Story = {
  id: number
  page: number
  /** 책 속 문장 */
  quote: string
  question: string
  /** 내가 생각을 남겼는지 */
  hasMyThought: boolean
  /** 생각을 남긴 멤버 수 */
  participantCount: number
  /** 생각을 남긴 멤버 (앞의 2명만) */
  participants: MemberProfile[]
}

export type PageRange = {
  start: number
  end: number
}

export type RoomDetail = {
  id: number
  name: string
  bookTitle: string
  author: string
  totalPages: number
  coverUrl?: string
  myId: number
  /** 내가 방장인지 */
  isHost: boolean
  /** 종료된 방 (읽기 전용) */
  isEnded: boolean
  /** 하루 목표 쪽수 */
  dailyGoal: number
  members: RoomMember[]
  /** 이야기를 묶어 보여주는 쪽 구간 */
  pageRanges: PageRange[]
}

/** 친구를 초대할 때 알려주는 값 */
export type RoomInvite = {
  inviteCode: string
  password: string
}

/** 설정에서 바꾼 방 정보 */
export type RoomInfoEdit = {
  name?: string
  totalPages?: number
  dailyGoal?: number
  book?: Pick<ShelfBook, 'title' | 'author' | 'coverUrl'>
}

/** 방 만들기에서 고르는 내 책장 책 */
export type ShelfBook = {
  /** 책장 id (userBookId) */
  id: string
  bookId: number
  title: string
  author: string
  coverUrl?: string
  totalPages: number
  status: ReadStatus
  /** 0~100 (읽는 중일 때) */
  progress: number
}

/** 페이지별 이야기에 남긴 생각 (답글이면 parentId) */
export type Thought = {
  id: number
  authorId: number
  content: string
  /** 표시용 "26.11.14" */
  createdAt: string
  /** 좋아요 누른 멤버 */
  likedBy: number[]
  /** 답글이면 원래 생각 id */
  parentId?: number
  /** @멘션한 멤버 */
  mentionId?: number
}

/** 이야기 상세로 이동할 때 넘기는 값: 방 화면에서 이미 "눌러서 확인하기"로 가림을 푼 경우 */
export type StoryLinkState = { revealed?: boolean }
