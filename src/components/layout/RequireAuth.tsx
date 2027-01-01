import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { reissueAccessToken } from '@/api/client'
import LoadState from '@/components/shared/LoadState'
import { useAuthStore } from '@/stores/authStore'

/**
 * 로그인해야 볼 수 있는 화면
 * - 새로고침·새 탭이라 Access Token이 없으면 Refresh Token 쿠키로 재발급받은 뒤 보여줌
 * - 로그인이 끝났으면 로그인 화면으로, 가입을 마치지 않았으면 회원가입으로
 */
function RequireAuth() {
  const hasToken = useAuthStore((state) => state.accessToken !== null)
  const isSessionEnded = useAuthStore((state) => state.isSessionEnded)
  const needsSignup = useAuthStore((state) => state.needsSignup)
  const [hasFailed, setHasFailed] = useState(false)
  const needsReissue = !hasToken && !isSessionEnded && !hasFailed

  useEffect(() => {
    if (!needsReissue) return
    let ignore = false
    // 401이면 재발급 함수가 로그인을 끝내므로, 여기서는 연결 실패·서버 오류만 안내
    reissueAccessToken().catch(() => {
      if (!ignore) setHasFailed(true)
    })
    return () => {
      ignore = true
    }
  }, [needsReissue])

  if (isSessionEnded) return <Navigate to="/onboarding?step=login" replace />
  if (hasToken) return needsSignup ? <Navigate to="/signup" replace /> : <Outlet />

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
