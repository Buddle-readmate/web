import { useId, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createRoom } from '@/api/rooms'
import icBack from '@/assets/icons/ic-back.svg'
import icCancel from '@/assets/icons/ic-cancel.svg'
import icCheckOn from '@/assets/icons/ic-check-on.svg'
import icSearch from '@/assets/icons/ic-search.svg'
import { BookOption, RoomInfoCard, SelectedBookCard } from '@/components/room/BookCards'
import InviteCodeBox from '@/components/room/InviteCodeBox'
import PinInput, { PIN_LENGTH } from '@/components/room/PinInput'
import RoomFlowModal from '@/components/room/RoomFlowModal'
import RoomInfoFields from '@/components/room/RoomInfoFields'
import Button from '@/components/shared/Button'
import LoadState from '@/components/shared/LoadState'
import MaskIcon from '@/components/shared/MaskIcon'
import StepIndicator from '@/components/signup/StepIndicator'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useShelf } from '@/hooks/useShelf'
import { useRoomStore } from '@/stores/roomStore'
import type { ShelfBook } from '@/types/room'
import { MAX_ROOM_MEMBERS, toRoomBook, validateRoomInfo, type DailyGoalPreset } from '@/utils/room'

const INPUT_STEPS = 3

const STEP_TEXT = [
  { title: '함께 읽을 책을 골라주세요', description: '교환독서는 방 하나에 책 한 권으로 진행돼요' },
  {
    title: '방 이름과 총 쪽수를 정해주세요',
    description: '판본이 달라도 진행률은 총 쪽수를 기준으로 해요',
  },
  { title: '방 비밀번호를 정해주세요', description: '비밀번호를 정하면 초대코드가 발급돼요' },
]

const ROOM_RULES = [
  '방 하나에 책 한 권, 최대 6명까지 함께 읽어요',
  '초대코드와 비밀번호를 입력해야 들어올 수 있어요',
  '혼자 기록하고 싶다면 초대 없이 시작해도 돼요',
]

const labelClassName = 'text-m-label-s font-semibold text-text-secondary lg:text-w-label-s'

/** 만든 방 (요청할 때 보낸 값과 서버가 발급한 초대코드) */
type CreatedRoom = {
  id: number
  inviteCode: string
  book: ShelfBook
  name: string
  totalPages: number
  password: string
}

type RoomCreateFlowProps = {
  onClose: () => void
}

/**
 * 교환독서 방 만들기 (모바일: 전체 화면 / 웹: 가운데 모달)
 * 1 책 고르기 → 2 방 이름·총 쪽수·하루 목표 → 3 비밀번호 → 완료(초대코드)
 */
function RoomCreateFlow({ onClose }: RoomCreateFlowProps) {
  const navigate = useNavigate()
  const titleId = useId()
  const { books, status: shelfStatus, reload: reloadShelf } = useShelf()
  const shelfBooks = books.map(toRoomBook)
  const { isPending, errorMessage, run, clearError } = useAsyncAction()

  const [step, setStep] = useState(0)
  const [query, setQuery] = useState('')
  const [book, setBook] = useState<ShelfBook | null>(null)
  const [name, setName] = useState('')
  const [pages, setPages] = useState('')
  const [goalPreset, setGoalPreset] = useState<DailyGoalPreset | null>(null)
  const [customGoal, setCustomGoal] = useState('')
  const [password, setPassword] = useState('')
  const [createdRoom, setCreatedRoom] = useState<CreatedRoom | null>(null)

  const roomInfo = validateRoomInfo(name, pages, goalPreset, customGoal)
  const { totalPages, dailyGoal } = roomInfo

  const canGoNext = [book !== null, roomInfo.isValid, password.length === PIN_LENGTH][step]

  // 내 책장 안에서만 찾기
  const trimmedQuery = query.trim()
  // 고른 책은 검색어와 안 맞아도 계속 보여줌 (안 보이는 책으로 다음 단계에 가지 않게)
  const visibleBooks = trimmedQuery
    ? shelfBooks.filter(
        (item) => item.id === book?.id || `${item.title} ${item.author}`.includes(trimmedQuery),
      )
    : shelfBooks

  const goNext = (event?: FormEvent) => {
    event?.preventDefault()
    if (!canGoNext || !book) return
    if (step < INPUT_STEPS - 1) {
      setStep(step + 1)
      return
    }
    void run(async () => {
      const { roomId, inviteCode } = await createRoom({
        bookId: book.bookId,
        name: name.trim(),
        totalPages,
        dailyGoal,
        password,
      })
      setCreatedRoom({ id: roomId, inviteCode, book, name: name.trim(), totalPages, password })
      setStep(INPUT_STEPS)
      // 창을 닫으면 바로 보이게 목록도 새로 불러옴
      void useRoomStore.getState().load()
    })
  }

  const goPrev = () => {
    clearError()
    if (step === 0) onClose()
    else setStep(step - 1)
  }

  const closeButton = (
    <button type="button" aria-label="방 만들기 닫기" onClick={onClose} className="flex shrink-0">
      <img src={icCancel} alt="" width={28} height={28} className="size-7" />
    </button>
  )

  // ───────── 완료 ─────────
  if (step === INPUT_STEPS && createdRoom) {
    return (
      <RoomFlowModal labelledBy={titleId} onClose={onClose} mobileVariant="fullscreen">
        <div className="hidden justify-end lg:flex">{closeButton}</div>
        <div className="flex min-h-0 flex-1 flex-col items-center gap-8 overflow-y-auto px-6 pt-[148px] lg:flex-none lg:px-0 lg:pt-0">
          <div className="flex flex-col items-center gap-2 text-center">
            <h2 id={titleId} className="text-m-head-l text-text-default lg:text-w-head-m">
              교환독서가 시작됐어요!
            </h2>
            <p className="text-m-body-l text-text-secondary lg:text-w-body-l">
              초대코드와 비밀번호를 친구와 공유하세요
            </p>
          </div>

          <div className="flex w-full flex-col rounded-3xl bg-green-50">
            <RoomInfoCard
              name={createdRoom.name}
              bookTitle={createdRoom.book.title}
              author={createdRoom.book.author}
              totalPages={createdRoom.totalPages}
              coverUrl={createdRoom.book.coverUrl}
              memberCount={1}
              maxMembers={MAX_ROOM_MEMBERS}
              className="px-5 pt-6 pb-5"
            />
            <InviteCodeBox
              roomName={createdRoom.name}
              inviteCode={createdRoom.inviteCode}
              password={createdRoom.password}
            />
          </div>
        </div>

        <div className="px-6 pt-4 pb-[52px] lg:px-0 lg:pt-2 lg:pb-0">
          <Button
            onClick={() => navigate(`/rooms/${createdRoom.id}`, { replace: true })}
            className="lg:h-14"
          >
            교환독서 시작하기
          </Button>
        </div>
      </RoomFlowModal>
    )
  }

  // ───────── 1~3단계 ─────────
  return (
    <RoomFlowModal labelledBy={titleId} onClose={onClose} mobileVariant="fullscreen">
      <form onSubmit={goNext} className="flex min-h-0 flex-1 flex-col lg:gap-6">
        {/* 모바일 위쪽: 1단계는 닫기, 이후는 뒤로 */}
        <div className="flex h-14 shrink-0 items-center justify-between px-6 lg:hidden">
          {step === 0 ? (
            <>
              <span />
              {closeButton}
            </>
          ) : (
            <button type="button" aria-label="이전 단계" onClick={goPrev} className="flex">
              <img src={icBack} alt="" width={24} height={24} className="size-6" />
            </button>
          )}
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-6 pt-3 lg:gap-6 lg:px-0 lg:pt-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col lg:gap-1">
              <h2
                id={titleId}
                className="text-m-head-m/[34px] font-semibold text-text-default lg:text-w-head-m"
              >
                {STEP_TEXT[step].title}
              </h2>
              <p className="text-m-body-m/[22px] text-text-secondary lg:text-w-body-l">
                {STEP_TEXT[step].description}
              </p>
            </div>
            <div className="hidden lg:flex">{closeButton}</div>
          </div>

          {step === 0 && (
            <div className="flex flex-col gap-5">
              <label className="flex h-[52px] items-center gap-2 rounded-2xl bg-surface-gray-light px-4 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-border-green">
                <MaskIcon src={icSearch} className="size-5 bg-text-weak" />
                <span className="sr-only">책 검색</span>
                <input
                  type="search"
                  name="book-search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    // Enter: 바로 걸러지므로 다음 단계로 넘어가지 않게
                    if (event.key === 'Enter') event.preventDefault()
                    // ESC: 검색어만 지우고 창은 닫지 않게 (창은 검색어가 없을 때 ESC로 닫힘)
                    if (event.key === 'Escape' && query) {
                      event.preventDefault()
                      setQuery('')
                    }
                  }}
                  placeholder="함께 읽을 책을 검색하세요"
                  className="min-w-0 flex-1 bg-transparent text-m-body-m/[22px] font-medium text-text-default outline-none placeholder:text-text-weak lg:text-w-body-l-medium lg:font-medium"
                />
              </label>

              <div className="flex flex-col gap-1">
                <p id={`${titleId}-shelf`} className={labelClassName}>
                  내 책장에서 고르기
                </p>
                {shelfStatus !== 'ready' ? (
                  <LoadState
                    status={shelfStatus}
                    loadingMessage="책장을 불러오고 있어요"
                    errorMessage="책장을 불러오지 못했어요"
                    onRetry={reloadShelf}
                    className="h-[160px] rounded-2xl bg-surface-gray-light"
                  />
                ) : visibleBooks.length === 0 ? (
                  <div className="flex h-[160px] flex-col items-center justify-center gap-1 rounded-2xl bg-surface-gray-light px-6 text-center">
                    <p className="text-m-body-l font-medium text-text-secondary lg:text-w-body-l-medium lg:font-medium">
                      {shelfBooks.length === 0
                        ? '내 책장에 아직 책이 없어요'
                        : `'${trimmedQuery}'에 맞는 책이 내 책장에 없어요`}
                    </p>
                    {shelfBooks.length === 0 ? (
                      <Link
                        to="/search"
                        className="text-m-label-m text-text-green underline lg:text-w-label-m"
                      >
                        책을 찾아 책장에 먼저 담아주세요
                      </Link>
                    ) : (
                      <p className="text-m-body-m text-text-weak lg:text-w-body-m">
                        다른 제목이나 저자로 찾아보세요.
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    role="radiogroup"
                    aria-labelledby={`${titleId}-shelf`}
                    className="flex flex-col gap-2"
                  >
                    {visibleBooks.map((item) => (
                      <BookOption
                        key={item.id}
                        book={item}
                        isSelected={book?.id === item.id}
                        onSelect={() => {
                          // 총 쪽수가 비었거나 이전 책 쪽수 그대로면 새 책 쪽수로 채우기
                          // (직접 고친 값은 유지, 판본이 다르면 고쳐 쓰면 됨)
                          if (!pages || pages === String(book?.totalPages)) {
                            setPages(String(item.totalPages))
                          }
                          setBook(item)
                        }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 1 && book && (
            <div className="flex flex-col gap-5">
              <SelectedBookCard book={book} onChange={() => setStep(0)} />
              <RoomInfoFields
                name={name}
                onNameChange={setName}
                pages={pages}
                onPagesChange={setPages}
                goalPreset={goalPreset}
                onGoalPresetChange={setGoalPreset}
                customGoal={customGoal}
                onCustomGoalChange={setCustomGoal}
                customLabel="기타"
              />
            </div>
          )}

          {step === 2 && book && (
            <div className="flex flex-1 flex-col justify-between gap-8">
              <div className="flex flex-col gap-5">
                <SelectedBookCard book={book} onChange={() => setStep(0)} />
                <PinInput label="방 비밀번호 4자리" value={password} onChange={setPassword} />
              </div>
              <ul className="flex flex-col gap-1 py-2">
                {ROOM_RULES.map((rule) => (
                  <li
                    key={rule}
                    className="flex items-center gap-1 text-m-body-m text-text-secondary lg:text-w-body-m"
                  >
                    <img src={icCheckOn} alt="" width={16} height={16} className="size-4" />
                    {rule}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 px-6 pt-4 pb-[52px] lg:gap-6 lg:px-0 lg:pt-0 lg:pb-0">
          <StepIndicator total={INPUT_STEPS} current={step} />
          {errorMessage && (
            <p
              role="alert"
              className="text-center text-m-caption text-text-error lg:text-w-caption"
            >
              {errorMessage}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={goPrev}
              className="hidden h-14 flex-1 items-center justify-center rounded-2xl bg-action-white text-w-label-l text-text-secondary lg:flex"
            >
              {step === 0 ? '취소' : '이전'}
            </button>
            <Button type="submit" disabled={!canGoNext || isPending} className="lg:flex-1">
              {isPending ? '만들고 있어요' : '다음'}
            </Button>
          </div>
        </div>
      </form>
    </RoomFlowModal>
  )
}

export default RoomCreateFlow
