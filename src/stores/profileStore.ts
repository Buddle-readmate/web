import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ProfileId } from '@/constants/profile'

type ProfileState = {
  /** 내가 고른 책짹이 (헤더·마이페이지 프로필) */
  profileId: ProfileId
  setProfileId: (profileId: ProfileId) => void
}

// TODO: 프로필 API 나오면 서버 값으로 교체 (지금은 이 기기에만 저장, 기본 1번)
export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profileId: 1,
      setProfileId: (profileId) => set({ profileId }),
    }),
    { name: 'buddle-profile' },
  ),
)
