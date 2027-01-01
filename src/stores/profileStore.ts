import { create } from 'zustand'
import type { UserProfile } from '@/types/user'

type ProfileState = {
  /** 내 프로필 (로그인 확인 때 RequireAuth가 불러옴) */
  profile: UserProfile | null
  setProfile: (profile: UserProfile) => void
}

export const useProfileStore = create<ProfileState>()((set) => ({
  profile: null,
  setProfile: (profile) => set({ profile }),
}))
