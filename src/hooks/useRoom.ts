import { useCallback } from 'react'
import { getRoomDetail } from '@/api/rooms'
import { useApiData } from '@/hooks/useApiData'
import { useProfileStore } from '@/stores/profileStore'
import { useRoomStoryStore } from '@/stores/roomStoryStore'
import { storyKey, useThoughtStore } from '@/stores/thoughtStore'
import type { RoomDetail, Story } from '@/types/room'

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

/**
 * 방의 이야기 목록 (이번 접속에서 등록한 이야기)
 * 이야기 상세에서 생각이나 답글을 남겼으면
 * "내 생각 남김"(myRepliedAt)으로 표시하고 생각 남긴 멤버(replierIds)에 나를 넣음
 */
export function useRoomStories(room: RoomDetail): Story[] {
  const addedStories = useRoomStoryStore((state) => state.addedStories[room.id])
  const addedThoughts = useThoughtStore((state) => state.addedThoughts)

  return (addedStories ?? []).map((story) => {
    const myThought = addedThoughts[storyKey(room.id, story.id)]?.find(
      (thought) => thought.authorId === room.myId,
    )
    if (!myThought) return story
    return {
      ...story,
      myRepliedAt: story.myRepliedAt ?? `20${myThought.createdAt}`,
      replierIds: story.replierIds.includes(room.myId)
        ? story.replierIds
        : [...story.replierIds, room.myId],
    }
  })
}
