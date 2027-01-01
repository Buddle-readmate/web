import ConfirmDialog from '@/components/room/ConfirmDialog'

type WithdrawDialogProps = {
  onConfirm: () => void
  onClose: () => void
  isPending: boolean
  errorMessage: string | null
}

/**
 * 회원 탈퇴 확인
 * TODO: 확인 창 시안 나오면 맞추기 (지금은 삭제·나가기 확인 창과 같은 모양)
 */
function WithdrawDialog({ onConfirm, onClose, isPending, errorMessage }: WithdrawDialogProps) {
  return (
    <ConfirmDialog
      title="정말 탈퇴하시겠어요?"
      description="내 책장과 기록이 모두 삭제되고, 내가 방장인 진행 중인 교환독서 방도 함께 삭제돼요. 삭제한 정보는 되돌릴 수 없어요"
      confirmLabel="탈퇴하기"
      onConfirm={onConfirm}
      onCancel={onClose}
      isPending={isPending}
      errorMessage={errorMessage}
    />
  )
}

export default WithdrawDialog
