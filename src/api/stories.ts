import { apiRequest } from '@/api/client'
import { toProfileId, type ProfileImage } from '@/api/users'
import { PROFILE_IMAGES } from '@/constants/profile'
import type { Story } from '@/types/room'

type StoryResponse = {
  storyId: number
  page: number
  quote: string
  question: string
  /** 내가 생각(기록)을 남겼는지 */
  hasMyRecord: boolean
  participantCount: number
  /** 생각을 남긴 멤버 (최대 2명만 옴) */
  participants: { userId: number; nickname: string | null; profileImage: ProfileImage | null }[]
}

/** 방의 이야기 전체 (쪽 순서는 화면에서 정렬) */
export async function getStories(roomId: number): Promise<Story[]> {
  const { stories } = await apiRequest<{ stories: StoryResponse[] }>(`/rooms/${roomId}/stories`)
  return stories.map((story) => ({
    id: story.storyId,
    page: story.page,
    quote: story.quote,
    question: story.question,
    hasMyThought: story.hasMyRecord,
    participantCount: story.participantCount,
    participants: story.participants.map((member) => ({
      id: member.userId,
      nickname: member.nickname ?? '알 수 없음',
      avatarUrl: PROFILE_IMAGES[toProfileId(member.profileImage)].avatar,
    })),
  }))
}

export type NewStory = Pick<Story, 'page' | 'quote' | 'question'>

export function createStory(roomId: number, story: NewStory) {
  return apiRequest<{ storyId: number }>(`/rooms/${roomId}/stories`, {
    method: 'POST',
    body: story,
  })
}
