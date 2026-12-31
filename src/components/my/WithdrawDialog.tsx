import { withdraw } from '@/api/auth'
import ConfirmDialog from '@/components/room/ConfirmDialog'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useAuthStore } from '@/stores/authStore'

type WithdrawDialogProps = {
  onWithdrawn: () => void
  onClose: () => void
}

/**
 * 회원 탈퇴 확인
 * TODO: 확인 창 시안 나오면 맞추기 (지금은 삭제·나가기 확인 창과 같은 모양)
 */
function WithdrawDialog({ onWithdrawn, onClose }: WithdrawDialogProps) {
  const clearSession = useAuthStore((state) => state.clearSession)
  const { isPending, errorMessage, run } = useAsyncAction()

  const handleConfirm = () =>
    run(async () => {
      await withdraw()
      // 요청 중에 뒤로가기로 화면을 벗어나도 로그인 정보는 비움
      clearSession()
    }, onWithdrawn)

  return (
    <ConfirmDialog
      title="정말 탈퇴하시겠어요?"
      description="내 책장과 기록이 모두 삭제되고, 내가 방장인 진행 중인 교환독서 방도 함께 삭제돼요. 삭제한 정보는 되돌릴 수 없어요"
      confirmLabel="탈퇴하기"
      onConfirm={handleConfirm}
      onCancel={onClose}
      isPending={isPending}
      errorMessage={errorMessage}
    />
  )
}

export default WithdrawDialog
