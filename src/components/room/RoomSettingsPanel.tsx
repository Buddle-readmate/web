import { useId, useState } from 'react'
import icCancel from '@/assets/icons/ic-cancel.svg'
import { SelectedBookCard } from '@/components/room/BookCards'
import BookChangeDialog from '@/components/room/BookChangeDialog'
import ConfirmDialog from '@/components/room/ConfirmDialog'
import RoomInfoFields from '@/components/room/RoomInfoFields'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import type { RoomDetail, RoomInfoEdit, ShelfBook } from '@/types/room'
import { toGoalPreset, validateRoomInfo, type DailyGoalPreset } from '@/utils/room'

type RoomSettingsPanelProps = {
  room: RoomDetail
  onClose: () => void
  /** 방 종료 (방장만) */
  onEnd: () => Promise<void>
  // 아래는 백엔드 API가 나오면 연결 (없으면 해당 버튼·수정이 안 보임)
  /** 책 변경에서 고를 내 책장 */
  shelfBooks?: ShelfBook[]
  /** 방장이 바꾼 값 (올바른 값만, 바뀔 때마다 바로 저장) */
  onSave?: (edit: RoomInfoEdit) => void
  onDelete?: () => void
  onLeave?: () => void
}

type Confirm = 'end' | 'delete' | 'leave' | null

const CONFIRM_TEXT = {
  end: {
    title: '교환독서를 종료하시겠어요?',
    description:
      '친구가 새로 참여하거나 이야기를 남길 수 없고, 지금까지의 기록은 읽기만 할 수 있어요. 다시 시작할 수 없어요',
    confirmLabel: '종료하기',
  },
  delete: {
    title: '독서방을 삭제하시겠어요?',
    description: '독서방에 관련된 모든 기록이 삭제되며, 복구할 수 없어요',
    confirmLabel: '삭제하기',
  },
  leave: {
    title: '독서방에서 나가시겠어요?',
    description: '내가 작성한 모든 기록이 삭제되며, 복구할 수 없어요',
    confirmLabel: '나가기',
  },
  hostLeave: {
    title: '독서방에서 나가시겠어요?',
    description: '방장이 나가면 독서방이 삭제되며, 복구할 수 없어요',
    confirmLabel: '나가기',
  },
}

const bottomButtonClassName =
  'flex h-14 w-full items-center justify-center rounded-2xl border border-border-default bg-action-white text-m-label-l lg:text-w-label-l'

/**
 * 교환독서방 설정 (모바일: 전체 화면 / 웹: 왼쪽 칸)
 * - 방장: 책·방 이름·총 쪽수·하루 목표 수정(바로 저장), 교환독서 종료, 독서방 삭제
 * - 일반 멤버·종료된 방: 보기만 가능, 나가기
 */
function RoomSettingsPanel({
  room,
  onClose,
  onEnd,
  shelfBooks = [],
  onSave,
  onDelete,
  onLeave,
}: RoomSettingsPanelProps) {
  const titleId = useId()
  const { isHost, isEnded } = room
  const canEdit = isHost && !isEnded && onSave !== undefined
  const ending = useAsyncAction()
  const [name, setName] = useState(room.name)
  const [pages, setPages] = useState(String(room.totalPages))
  const [goalPreset, setGoalPreset] = useState<DailyGoalPreset | null>(toGoalPreset(room.dailyGoal))
  const [customGoal, setCustomGoal] = useState(
    toGoalPreset(room.dailyGoal) === 'custom' ? String(room.dailyGoal) : '',
  )
  const [isBookDialogOpen, setIsBookDialogOpen] = useState(false)
  const [confirm, setConfirm] = useState<Confirm>(null)
  // 지금 책의 원래 쪽수 (총 쪽수를 직접 고쳤는지 판단용, 바로 저장돼도 바뀌지 않음)
  const [bookPages, setBookPages] = useState(String(room.totalPages))

  const myPage = room.members.find((member) => member.id === room.myId)?.readPage ?? 0
  const myPercent =
    room.totalPages > 0 ? Math.min(100, Math.round((myPage / room.totalPages) * 100)) : 0
  const currentBook: ShelfBook = {
    id: 'current',
    bookId: -1,
    title: room.bookTitle,
    author: room.author,
    coverUrl: room.coverUrl,
    totalPages: room.totalPages,
    status: myPercent >= 100 ? 'done' : 'reading',
    progress: myPercent,
  }

  // 입력이 바뀔 때마다 올바른 값만 바로 저장 (저장 버튼 없는 시안)
  const save = (next: {
    name?: string
    pages?: string
    goalPreset?: DailyGoalPreset | null
    customGoal?: string
  }) => {
    const values = {
      name: next.name ?? name,
      pages: next.pages ?? pages,
      goalPreset: next.goalPreset !== undefined ? next.goalPreset : goalPreset,
      customGoal: next.customGoal ?? customGoal,
    }
    const result = validateRoomInfo(values.name, values.pages, values.goalPreset, values.customGoal)
    const edit: RoomInfoEdit = {}
    if (result.isNameValid) edit.name = values.name.trim()
    // 총 쪽수와 하루 목표는 함께 맞을 때만 같이 저장 (목표가 쪽수보다 큰 상태로 저장되지 않게)
    if (result.isPagesValid && result.isGoalValid) {
      edit.totalPages = result.totalPages
      edit.dailyGoal = result.dailyGoal
    }
    onSave?.(edit)
  }

  const changeBook = (book: ShelfBook) => {
    // 총 쪽수가 이전 책 쪽수 그대로면 새 책 쪽수로 바꾸기 (직접 고친 값은 유지)
    const nextPages = pages === bookPages ? String(book.totalPages) : pages
    setBookPages(String(book.totalPages))
    setPages(nextPages)
    onSave?.({ book: { title: book.title, author: book.author, coverUrl: book.coverUrl } })
    save({ pages: nextPages })
    setIsBookDialogOpen(false)
  }

  const confirmText =
    confirm === 'end' || confirm === 'delete'
      ? CONFIRM_TEXT[confirm]
      : confirm === 'leave'
        ? isHost
          ? CONFIRM_TEXT.hostLeave
          : CONFIRM_TEXT.leave
        : null

  return (
    <section aria-labelledby={titleId} className="flex min-h-0 flex-1 flex-col">
      <header className="flex h-14 shrink-0 items-center justify-between px-6 lg:px-0">
        <h2 id={titleId} className="text-m-head-m text-text-default lg:text-w-head-m">
          설정
        </h2>
        <button type="button" aria-label="설정 닫기" onClick={onClose} className="flex">
          <img src={icCancel} alt="" width={24} height={24} className="size-6 lg:size-7" />
        </button>
      </header>

      <div className="flex min-h-0 flex-1 flex-col justify-between gap-8 overflow-y-auto px-6 pt-3 pb-[52px] lg:px-0 lg:pt-6 lg:pb-10">
        <div className="flex flex-col gap-5">
          <SelectedBookCard
            book={currentBook}
            onChange={canEdit ? () => setIsBookDialogOpen(true) : undefined}
          />
          <RoomInfoFields
            name={name}
            onNameChange={(value) => {
              setName(value)
              save({ name: value })
            }}
            pages={pages}
            onPagesChange={(value) => {
              setPages(value)
              save({ pages: value })
            }}
            goalPreset={goalPreset}
            onGoalPresetChange={(value) => {
              setGoalPreset(value)
              save({ goalPreset: value })
            }}
            customGoal={customGoal}
            onCustomGoalChange={(value) => {
              setCustomGoal(value)
              save({ customGoal: value })
            }}
            customLabel="직접"
            disabled={!canEdit}
          />
          {!canEdit && (
            <p className="text-m-caption text-text-weak lg:text-w-caption">
              {isEnded
                ? '종료된 교환독서방이라 바꿀 수 없어요'
                : isHost
                  ? '방 정보 수정은 아직 준비 중이에요'
                  : '방 정보는 방장만 바꿀 수 있어요'}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {isHost && !isEnded && (
            <button
              type="button"
              onClick={() => {
                ending.clearError()
                setConfirm('end')
              }}
              className={`${bottomButtonClassName} text-text-error`}
            >
              교환독서 종료하기
            </button>
          )}
          {isHost && onDelete && (
            <button
              type="button"
              onClick={() => setConfirm('delete')}
              // 시안: 모바일은 회색 글씨(아래 나가기가 빨강), 웹은 삭제만 있어서 빨강
              className={`${bottomButtonClassName} text-text-secondary lg:text-text-error`}
            >
              독서방 삭제하기
            </button>
          )}
          {onLeave && (
            <button
              type="button"
              onClick={() => setConfirm('leave')}
              className={`${bottomButtonClassName} text-text-error ${isHost ? 'lg:hidden' : ''}`}
            >
              나가기
            </button>
          )}
        </div>
      </div>

      {isBookDialogOpen && (
        <BookChangeDialog
          books={shelfBooks}
          currentTitle={room.bookTitle}
          onChange={changeBook}
          onClose={() => setIsBookDialogOpen(false)}
        />
      )}
      {confirmText && (
        <ConfirmDialog
          {...confirmText}
          isPending={ending.isPending}
          errorMessage={ending.errorMessage}
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            if (confirm === 'end') {
              void ending.run(onEnd, () => setConfirm(null))
              return
            }
            setConfirm(null)
            // 방장이 나가면 방 삭제와 같음
            if (confirm === 'delete' || isHost) onDelete?.()
            else onLeave?.()
          }}
        />
      )}
    </section>
  )
}

export default RoomSettingsPanel
