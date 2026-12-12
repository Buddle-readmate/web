import { useNavigate } from 'react-router-dom'

/**
 * 앱 안에서 이동해 온 기록이 있는지 (주소를 직접 입력했거나 새로고침한 첫 화면이면 false)
 * replace 이동·리다이렉트 뒤에는 location.key가 바뀌어서 'default'로는 판단할 수 없어
 * React Router가 history.state에 넣는 기록 순번(idx)으로 확인
 * (idx는 React Router 내부 값이라, 라이브러리 업그레이드 때는 여기만 확인하면 됨)
 */
export function hasAppHistory() {
  const historyIndex = (window.history.state as { idx?: number } | null)?.idx ?? 0
  return historyIndex > 0
}

/**
 * 뒤로가기 버튼 동작
 * - 앱 안 이전 기록이 있으면 브라우저 뒤로가기와 똑같이 이전 화면으로
 * - 없으면 fallback 주소로 (현재 기록을 덮어써서, 다시 뒤로가기를 눌러도 이 화면으로 안 돌아옴)
 */
export function useGoBack(fallback: string) {
  const navigate = useNavigate()

  return () => {
    if (hasAppHistory()) navigate(-1)
    else navigate(fallback, { replace: true })
  }
}
