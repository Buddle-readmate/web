import { useState, type FormEvent } from 'react'
import Button from '@/components/shared/Button'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useReadingInfo } from '@/hooks/useReadingInfo'
import type { ReadStatus } from '@/types/shelf'
import { onlyDigits, ROOM_PAGES_MAX } from '@/utils/room'
import { shelfInputClassName } from './BookInfoFields'
import ReadStatusFields from './ReadStatusFields'
import ShelfModalFrame from './ShelfModalFrame'

type AddToShelfModalProps = {
  /** undefined: 조회 중, null: 정보가 없어 직접 입력 */
  pageCount: number | null | undefined
  onAdd: (info: { status: ReadStatus; pageCount: number }) => Promise<void>
  onAdded: () => void
  onClose: () => void
}

/** 내 책장에 추가 모달: 독서 상태를 골라야 추가하기 버튼이 켜짐 (쪽수 정보가 없는 책은 쪽수도 입력) */
function AddToShelfModal({ pageCount, onAdd, onAdded, onClose }: AddToShelfModalProps) {
  const reading = useReadingInfo()
  const { isPending, errorMessage, run } = useAsyncAction()
  const [pages, setPages] = useState('')
  const finalPageCount = pageCount ?? Number(pages)
  const canAdd =
    reading.info !== null &&
    pageCount !== undefined &&
    finalPageCount > 0 &&
    finalPageCount <= ROOM_PAGES_MAX

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const status = reading.info?.status
    if (canAdd && status) void run(() => onAdd({ status, pageCount: finalPageCount }), onAdded)
  }

  return (
    <ShelfModalFrame
      title="내 책장에 추가"
      onClose={onClose}
      isPending={isPending}
      errorMessage={errorMessage}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-6">
        <ReadStatusFields {...reading} />
        {/* TODO: 쪽수 입력칸은 시안이 없어 책 직접 추가 모달과 같은 모양으로 둠 (디자인 확인 필요) */}
        {pageCount === null && (
          <div className="flex flex-col gap-1">
            <label
              htmlFor="add-shelf-pages"
              className="text-m-body-m font-semibold text-text-secondary lg:px-0.5 lg:text-w-label-s"
            >
              총 페이지 수
            </label>
            <input
              id="add-shelf-pages"
              inputMode="numeric"
              autoComplete="off"
              value={pages}
              onChange={(event) =>
                setPages(onlyDigits(event.target.value).slice(0, String(ROOM_PAGES_MAX).length))
              }
              placeholder="총 페이지 수를 입력해주세요"
              className={shelfInputClassName}
            />
          </div>
        )}
        <Button type="submit" size="small" disabled={!canAdd || isPending} aria-busy={isPending}>
          {isPending ? '추가하는 중…' : '추가하기'}
        </Button>
      </form>
    </ShelfModalFrame>
  )
}

export default AddToShelfModal
