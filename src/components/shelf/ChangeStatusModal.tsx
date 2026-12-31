import type { FormEvent } from 'react'
import ReadStatusFields from '@/components/book/ReadStatusFields'
import ShelfModalFrame from '@/components/book/ShelfModalFrame'
import Button from '@/components/shared/Button'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useReadingInfo } from '@/hooks/useReadingInfo'
import type { ReadingInfo } from '@/types/shelf'

type ChangeStatusModalProps = {
  initial: ReadingInfo
  onApply: (info: ReadingInfo) => Promise<void>
  onClose: () => void
}

/** 독서 상태 변경 모달: 지금 상태가 골라진 채로 열리고, 바꿔야 적용하기가 켜짐 */
function ChangeStatusModal({ initial, onApply, onClose }: ChangeStatusModalProps) {
  const reading = useReadingInfo(initial)
  const { isPending, errorMessage, run } = useAsyncAction()
  const info = reading.info
  // 날짜 칸은 비어 있던 값을 오늘로 채워 보여주므로, 같은 기준으로 처음 값과 비교
  const isChanged =
    info !== null &&
    (info.status !== initial.status ||
      (reading.hasDates &&
        (info.startDate !== (initial.startDate ?? reading.today) ||
          info.endDate !== (initial.endDate ?? reading.today))))

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (info && isChanged) void run(() => onApply(info), onClose)
  }

  return (
    <ShelfModalFrame
      title="독서 상태 변경"
      onClose={onClose}
      isPending={isPending}
      errorMessage={errorMessage}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        <ReadStatusFields {...reading} />
        <Button type="submit" size="small" disabled={!isChanged || isPending} aria-busy={isPending}>
          {isPending ? '적용하는 중…' : '적용하기'}
        </Button>
      </form>
    </ShelfModalFrame>
  )
}

export default ChangeStatusModal
