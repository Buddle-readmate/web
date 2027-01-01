import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { ApiError, reissueAccessToken } from '@/api/client'
import { getMyProfile } from '@/api/users'
import LoadState from '@/components/shared/LoadState'
import { useAuthStore } from '@/stores/authStore'
import { useProfileStore } from '@/stores/profileStore'

/** 새로고침·새 탭이라 Access Token이 없으면 재발급받은 뒤 내 프로필 조회 */
async function loadProfile() {
  if (!useAuthStore.getState().accessToken) await reissueAccessToken()
  try {
    return await getMyProfile()
  } catch (error) {
    // 조회하는 사이 다른 탭에서 계정이 바뀌었으면 새 계정으로 다시 조회
    if (error instanceof ApiError && error.code === 'ACCOUNT_CHANGED') return getMyProfile()
    throw error
  }
}

/**
 * 로그인해야 볼 수 있는 화면
 * - 내 프로필까지 불러온 뒤 보여줌
 * - 로그인이 끝났으면 로그인 화면으로, 가입을 마치지 않았으면 회원가입으로
 */
function RequireAuth() {
  const isSessionEnded = useAuthStore((state) => state.isSessionEnded)
  const needsSignup = useAuthStore((state) => state.needsSignup)
  const setOnboarded = useAuthStore((state) => state.setOnboarded)
  const hasProfile = useProfileStore((state) => state.profile !== null)
  const setProfile = useProfileStore((state) => state.setProfile)
  const [hasFailed, setHasFailed] = useState(false)
  const needsProfile = !hasProfile && !isSessionEnded && !needsSignup && !hasFailed

  useEffect(() => {
    if (!needsProfile) return
    let ignore = false
    loadProfile()
      .then((profile) => {
        if (ignore) return
        if (profile.onboarded) setProfile(profile)
        setOnboarded(profile.onboarded)
      })
      .catch(() => {
        // 401이면 재발급 함수가 로그인을 끝내므로, 여기서는 연결 실패·서버 오류만 안내
        if (!ignore) setHasFailed(true)
      })
    return () => {
      ignore = true
    }
  }, [needsProfile, setProfile, setOnboarded])

  if (isSessionEnded) return <Navigate to="/onboarding?step=login" replace />
  if (needsSignup) return <Navigate to="/signup" replace />
  if (hasProfile) return <Outlet />

  return (
    <main className="bg-surface-page">
      <LoadState
        status={hasFailed ? 'error' : 'loading'}
        loadingMessage="로그인을 확인하고 있어요"
        errorMessage="서버에 연결하지 못했어요"
        onRetry={() => setHasFailed(false)}
        className="min-h-dvh"
      />
    </main>
  )
}

export default RequireAuth
