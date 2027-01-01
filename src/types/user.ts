import type { ProfileId } from '@/constants/profile'

/** 내 프로필 (가입 전이면 닉네임이 비어 있고 책짹이는 1번) */
export type UserProfile = {
  id: number
  nickname: string
  profileId: ProfileId
  /** 가입(닉네임·책짹이 저장)을 마쳤는지 */
  onboarded: boolean
}
