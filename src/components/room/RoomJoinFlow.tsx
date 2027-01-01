import { useId, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiError } from '@/api/client'
import { joinRoom } from '@/api/rooms'
import icCancel from '@/assets/icons/ic-cancel.svg'
import PinInput, { PIN_LENGTH } from '@/components/room/PinInput'
import RoomFlowModal from '@/components/room/RoomFlowModal'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useRoomStore } from '@/stores/roomStore'
import { INVITE_CODE_LENGTH, MAX_ROOM_MEMBERS, normalizeInviteCode } from '@/utils/room'

type RoomJoinFlowProps = {
  onClose: () => void
}

/** 초대코드를 바꿔야 하는 오류 */
const CODE_ERRORS: Record<string, string> = {
  ROOM_INVALID_INVITE_CODE: '초대코드를 다시 확인해주세요',
  ROOM_FULL: `인원이 가득 찬 방이에요 (최대 ${MAX_ROOM_MEMBERS}명)`,
  ROOM_ALREADY_ENDED: '이미 종료된 방이에요',
  ROOM_ALREADY_MEMBER: '이미 참여 중인 방이에요',
  ROOM_MEMBER_KICKED: '다시 참여할 수 없는 방이에요',
  ROOM_BOOK_ACCESS_DENIED: '이 방의 책은 함께 읽을 수 없어요',
}

const secondaryButtonClassName =
  'flex h-12 flex-1 items-center justify-center rounded-2xl bg-action-white text-m-label-m text-text-secondary lg:h-14 lg:text-w-label-l'
const primaryButtonClassName =
  'flex h-12 shrink-0 items-center justify-center rounded-2xl bg-action-green px-7 text-m-label-m text-text-contrast disabled:bg-action-disabled lg:h-14 lg:flex-1 lg:text-w-label-l'

/**
 * 코드로 참가하기 (모바일: 가운데 카드 / 웹: 가운데 모달)
 * 1 초대코드 입력 → 2 비밀번호 4자리
 * 시안의 방 정보 미리보기는 백엔드에 조회 API가 없어 뺌
 */
function RoomJoinFlow({ onClose }: RoomJoinFlowProps) {
  const navigate = useNavigate()
  const titleId = useId()

  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')
  const [step, setStep] = useState<'code' | 'password'>('code')
  const [password, setPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const { isPending, run } = useAsyncAction()
  const inviteCode = normalizeInviteCode(code)

  const submitCode = (event: FormEvent) => {
    event.preventDefault()
    if (inviteCode.length !== INVITE_CODE_LENGTH) {
      setCodeError(`초대코드 ${INVITE_CODE_LENGTH}자리를 입력해주세요`)
      return
    }
    setStep('password')
  }

  const goBackToCode = () => {
    setStep('code')
    setPassword('')
    setPasswordError('')
  }

  // 서버가 코드와 비밀번호를 한 번에 확인하므로, 오류에 따라 고칠 단계로 돌아가서 안내
  const showError = (error: unknown) => {
    const codeMessage = error instanceof ApiError && error.code && CODE_ERRORS[error.code]
    if (codeMessage) {
      goBackToCode()
      setCodeError(codeMessage)
      return
    }
    if (error instanceof ApiError && error.code === 'ROOM_INVALID_PASSWORD') {
      setPassword('')
      setPasswordError('비밀번호가 맞지 않아요. 다시 입력해주세요')
      return
    }
    setPasswordError(
      error instanceof Error ? error.message : '참가하지 못했어요. 다시 시도해주세요',
    )
  }

  const submitPassword = (event: FormEvent) => {
    event.preventDefault()
    let joinedRoomId: number | null = null
    void run(
      async () => {
        try {
          joinedRoomId = (await joinRoom(inviteCode, password)).roomId
          // 창을 이미 닫았어도 목록에 보이게
          void useRoomStore.getState().load()
        } catch (error) {
          showError(error)
        }
      },
      // 참가하는 동안 창을 닫았으면 이동하지 않음
      () => {
        if (joinedRoomId !== null) navigate(`/rooms/${joinedRoomId}`, { replace: true })
      },
    )
  }

  return (
    <RoomFlowModal labelledBy={titleId} onClose={onClose} mobileVariant="card">
      <div className="flex flex-col gap-4 lg:gap-6">
        <div className="flex items-center justify-between">
          <h2 id={titleId} className="text-m-head-m text-text-default lg:text-w-head-m">
            코드로 참가하기
          </h2>
          <button type="button" aria-label="참가하기 닫기" onClick={onClose} className="flex">
            <img src={icCancel} alt="" width={24} height={24} className="size-6 lg:size-7" />
          </button>
        </div>

        {step === 'password' ? (
          <form onSubmit={submitPassword}>
            {/* 요청 중에 바꾼 입력을 이전 응답이 덮어쓰지 않게 막음 */}
            <fieldset disabled={isPending} className="flex min-w-0 flex-col gap-4 lg:gap-6">
              <div className="flex flex-col gap-3 lg:gap-6">
                <p className="text-m-body-m text-text-secondary lg:text-w-body-l">
                  초대코드 <span className="font-semibold text-text-default">{inviteCode}</span>
                </p>
                <PinInput
                  label="방 비밀번호 4자리"
                  value={password}
                  onChange={(next) => {
                    setPassword(next)
                    if (passwordError) setPasswordError('')
                  }}
                  error={passwordError}
                />
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={goBackToCode} className={secondaryButtonClassName}>
                  이전
                </button>
                <button
                  type="submit"
                  disabled={password.length !== PIN_LENGTH || isPending}
                  className={primaryButtonClassName}
                >
                  {isPending ? '참가하고 있어요' : '확인'}
                </button>
              </div>
            </fieldset>
          </form>
        ) : (
          <form onSubmit={submitCode} className="flex flex-col gap-4 lg:gap-6">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="join-code"
                className="text-m-label-s text-text-secondary lg:text-w-label-s"
              >
                초대코드
              </label>
              <input
                id="join-code"
                name="join-code"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                value={code}
                maxLength={12}
                onChange={(event) => {
                  setCode(event.target.value.toUpperCase())
                  if (codeError) setCodeError('')
                }}
                placeholder="공유받은 코드를 입력해주세요"
                aria-invalid={Boolean(codeError)}
                aria-describedby={codeError ? 'join-code-error' : undefined}
                className={`h-[52px] w-full rounded-2xl border-[1.5px] bg-surface-white px-4 text-m-body-l font-medium text-text-default caret-text-default outline-none placeholder:text-text-weak lg:text-w-body-l-medium lg:font-medium ${codeError ? 'border-border-error' : 'border-border-default focus:border-border-green'}`}
              />
              {codeError && (
                <p
                  id="join-code-error"
                  role="alert"
                  className="text-m-caption text-text-error lg:text-w-caption"
                >
                  {codeError}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={onClose} className={secondaryButtonClassName}>
                취소
              </button>
              <button
                type="submit"
                disabled={inviteCode.length === 0}
                className={primaryButtonClassName}
              >
                다음
              </button>
            </div>
          </form>
        )}
      </div>
    </RoomFlowModal>
  )
}

export default RoomJoinFlow
