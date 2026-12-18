import type { FormEvent } from 'react'
import Button from '@/components/shared/Button'
import type { ReadingInfo } from '@/types/shelf'
import { useReadingInfo } from '@/hooks/useReadingInfo'
import ReadStatusFields from './ReadStatusFields'
import ShelfModalFrame from './ShelfModalFrame'

type AddToShelfModalProps = {
  onAdd: (info: ReadingInfo) => void
  onClose: () => void
}

/** 내 책장에 추가 모달: 독서 상태를 골라야 추가하기 버튼이 켜짐 */
function AddToShelfModal({ onAdd, onClose }: AddToShelfModalProps) {
  const reading = useReadingInfo()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (reading.info) onAdd(reading.info)
  }

  return (
    <ShelfModalFrame title="내 책장에 추가" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        <ReadStatusFields {...reading} />
        <Button type="submit" size="small" disabled={!reading.info}>
          추가하기
        </Button>
      </form>
    </ShelfModalFrame>
  )
}

export default AddToShelfModal
