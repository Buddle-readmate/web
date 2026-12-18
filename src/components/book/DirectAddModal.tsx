import { useState, type FormEvent } from 'react'
import Button from '@/components/shared/Button'
import StepIndicator from '@/components/signup/StepIndicator'
import { useBookInfoInput } from '@/hooks/useBookInfoInput'
import { useReadingInfo } from '@/hooks/useReadingInfo'
import type { ShelfBook } from '@/types/shelf'
import BookInfoFields from './BookInfoFields'
import ReadStatusFields from './ReadStatusFields'
import ShelfModalFrame from './ShelfModalFrame'
import { SubButton } from './ShelfModalButtons'

type DirectAddModalProps = {
  onAdd: (book: Omit<ShelfBook, 'id' | 'addedAt'>) => void
  onClose: () => void
}

/**
 * 책 직접 추가 모달 (검색 결과가 없을 때)
 * 1단계: 책 제목·저자 이름·총 페이지 수를 모두 입력해야 다음
 * 2단계: 독서 상태를 골라야 확인 (이전으로 1단계에 돌아가면 입력한 값 그대로)
 * 모바일은 단계 막대 없음 (시안)
 */
function DirectAddModal({ onAdd, onClose }: DirectAddModalProps) {
  const [step, setStep] = useState<0 | 1>(0)
  const bookInfo = useBookInfoInput()
  const reading = useReadingInfo()

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (step === 0) {
      if (bookInfo.isValid) setStep(1)
      return
    }
    if (reading.info) onAdd({ ...bookInfo.value, ...reading.info })
  }

  return (
    <ShelfModalFrame title="책 직접 추가하기" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        {step === 0 ? (
          <BookInfoFields {...bookInfo} idPrefix="direct" autoFocus />
        ) : (
          <ReadStatusFields {...reading} />
        )}

        <div className="flex flex-col gap-4">
          <div className="hidden lg:block">
            <StepIndicator total={2} current={step} />
          </div>
          <div className="flex gap-2 lg:gap-3">
            {step === 0 ? (
              <SubButton onClick={onClose}>취소</SubButton>
            ) : (
              <SubButton onClick={() => setStep(0)}>이전</SubButton>
            )}
            <Button
              type="submit"
              size="pair"
              disabled={step === 0 ? !bookInfo.isValid : !reading.info}
              className="flex-1"
            >
              {step === 0 ? '다음' : '확인'}
            </Button>
          </div>
        </div>
      </form>
    </ShelfModalFrame>
  )
}

export default DirectAddModal
