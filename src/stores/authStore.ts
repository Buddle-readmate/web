import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

type AuthState = {
  /** Access Token은 메모리에만 둠 (새로고침하면 Refresh Token 쿠키로 재발급) */
  accessToken: string | null
  /** 온보딩(회원가입)까지 마친 회원인지 */
  isSignedUp: boolean
  /** 로그인 성공 */
  setSession: (session: { accessToken: string; onboarded: boolean }) => void
  setAccessToken: (accessToken: string) => void
  completeSignup: () => void
  /** 로그아웃·탈퇴·로그인 만료 */
  clearSession: () => void
}

// isSignedUp은 가입을 마친 사용자가 뒤로가기로 온보딩·회원가입 화면에 돌아가지 않게 막는 용도
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      isSignedUp: false,
      setSession: ({ accessToken, onboarded }) => set({ accessToken, isSignedUp: onboarded }),
      setAccessToken: (accessToken) => set({ accessToken }),
      // TODO: 온보딩 정보 저장 API(/users) 나오면 가입 요청 성공 후 호출
      completeSignup: () => set({ isSignedUp: true }),
      clearSession: () => set({ accessToken: null, isSignedUp: false }),
    }),
    {
      name: 'buddle-auth',
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ isSignedUp }) => ({ isSignedUp }),
    },
  ),
)
