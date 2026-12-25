import SheetModal from '@/components/shared/SheetModal'

type LogoutConfirmSheetProps = {
  onConfirm: () => void
  onClose: () => void
  /** 로그아웃 요청 중 (버튼 중복 클릭 막기) */
  isPending?: boolean
}

/** 로그아웃 확인 (앱 설정과 같은 창 모양: 모바일 바텀시트 / 웹 가운데 모달) */
function LogoutConfirmSheet({ onConfirm, onClose, isPending = false }: LogoutConfirmSheetProps) {
  return (
    <SheetModal
      title="로그아웃 하시겠습니까?"
      description={
        <>
          다시 로그인하면 내 책장과 기록을 그대로 볼 수 있어요
          <span className="hidden lg:inline">.</span>
        </>
      }
      onClose={onClose}
      centered
    >
      {/* 모바일: 두 버튼 반반 / 웹: 가운데에 취소·로그아웃 (앱 설정과 같은 버튼 모양) */}
      <div className="flex justify-center gap-3 lg:pt-3">
        <button
          type="button"
          onClick={onClose}
          className="h-14 flex-1 rounded-2xl border-[1.5px] border-border-strong bg-surface-white text-m-label-l text-text-default lg:h-auto lg:flex-none lg:px-6 lg:py-3.5 lg:text-w-label-s"
        >
          취소
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isPending}
          aria-busy={isPending}
          className="h-14 flex-1 rounded-2xl bg-action-green text-m-label-l text-text-contrast disabled:opacity-60 lg:h-auto lg:flex-none lg:px-6 lg:py-3.5 lg:text-w-label-s"
        >
          {isPending ? '로그아웃 중…' : '로그아웃'}
        </button>
      </div>
    </SheetModal>
  )
}

export default LogoutConfirmSheet
