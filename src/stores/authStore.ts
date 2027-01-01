import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { resetUserStores } from '@/stores/resetUserStores'

type AuthState = {
  /** Access Token은 메모리에만 둠 (새로고침하면 Refresh Token 쿠키로 재발급) */
  accessToken: string | null
  /** 온보딩(회원가입)까지 마친 회원인지 */
  isSignedUp: boolean
  /** 로그인은 했지만 가입(닉네임·프로필)을 안 마친 회원인지 (새 탭에서는 프로필을 조회한 뒤 알 수 있음) */
  needsSignup: boolean
  /** 로그아웃·탈퇴·로그인 만료로 로그인이 끝났는지 (true면 재발급하지 않고 바로 로그인 화면으로) */
  isSessionEnded: boolean
  /** 로그인 성공 */
  setSession: (session: { accessToken: string; onboarded: boolean }) => void
  setAccessToken: (accessToken: string) => void
  /** 가입을 마쳤는지 반영 (프로필 조회·가입 완료) */
  setOnboarded: (onboarded: boolean) => void
  /** 로그아웃·탈퇴·로그인 만료 */
  clearSession: () => void
}

// isSignedUp은 가입을 마친 사용자가 뒤로가기로 온보딩·회원가입 화면에 돌아가지 않게 막는 용도
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      isSignedUp: false,
      needsSignup: false,
      isSessionEnded: false,
      setSession: ({ accessToken, onboarded }) =>
        set({
          accessToken,
          isSignedUp: onboarded,
          needsSignup: !onboarded,
          isSessionEnded: false,
        }),
      setAccessToken: (accessToken) => set({ accessToken, isSessionEnded: false }),
      setOnboarded: (onboarded) => set({ isSignedUp: onboarded, needsSignup: !onboarded }),
      clearSession: () => {
        resetUserStores()
        set({ accessToken: null, isSignedUp: false, needsSignup: false, isSessionEnded: true })
      },
    }),
    {
      name: 'buddle-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ isSignedUp, needsSignup }) => ({ isSignedUp, needsSignup }),
    },
  ),
)
