import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import icBack from '@/assets/icons/ic-back.svg'
import icCheckWhite from '@/assets/icons/ic-check-white.svg'
import icClose from '@/assets/icons/ic-close.svg'
import icPen from '@/assets/icons/ic-pen.svg'
import icRight from '@/assets/icons/ic-right.svg'
import CharacterAvatar from '@/components/my/CharacterAvatar'
import NotificationSettingsFields from '@/components/my/NotificationSettingsFields'
import {
  NICKNAME_MAX,
  NICKNAME_MIN,
  PROFILE_OPTIONS,
  READING_GOAL_MAX,
  type ProfileId,
} from '@/constants/profile'
import { useProfileStore } from '@/stores/profileStore'
import { useBackdropClose } from '@/hooks/useBackdropClose'
import { useModal } from '@/hooks/useModal'
import type { NotificationSettings, ReadingGoal } from '@/types/my'
import { getNotificationSummary } from '@/utils/my'

/** 저장할 때 바뀐 항목만 담음 */
export type SettingsChanges = {
  profile?: { nickname?: string; profileId?: ProfileId }
  notification?: Partial<NotificationSettings>
  goal?: { year: number; target: number }
}

type AppSettingsSheetProps = {
  nickname: string
  /** 서버에 저장된 올해 독서 목표 · 알림 설정 (아직 못 불러왔으면 null) */
  goal: ReadingGoal | null
  notificationSettings: NotificationSettings | null
  hasLoadFailed: boolean
  onRetryLoad: () => void
  /** 저장에 성공하면 onSaved를 부름 */
  onSave: (changes: SettingsChanges, onSaved: () => void) => void
  /** 저장 중 (창을 닫았다 다시 열어도 이어짐) */
  isSaving: boolean
  saveErrorMessage: string | null
  onClose: () => void
  /** 모바일 앱 설정 화면 아래 '로그아웃' (웹은 마이페이지 왼쪽 목록에 있음) */
  onLogout: () => void
  /** '회원 탈퇴' (모바일·웹 공통) */
  onWithdraw: () => void
}

/** 앱 설정 안에서 바꿔 보는 화면 (캐릭터 선택은 시안, 알림·목표는 기존 입력 칸 재사용) */
type Step = 'main' | 'character' | 'notification' | 'goal'

const STEP_TITLE: Record<Exclude<Step, 'main'>, string> = {
  character: '캐릭터 선택하기',
  notification: '알림 설정',
  goal: '독서 목표',
}

const rowClass =
  'flex w-full items-center gap-2.5 rounded-2xl border-[1.5px] border-border-strong bg-surface-white py-3.5 pr-3.5 pl-4 text-left lg:gap-3 lg:py-4 lg:pr-4 lg:pl-[18px]'
const rowTextClass = 'min-w-0 flex-1 text-m-label-m font-medium text-text-default lg:text-w-label-m'
const sectionLabelClass = 'text-m-body-m font-semibold text-text-secondary lg:text-w-label-s'

/** 저장된 값과 다른 것만 고르기 (없으면 undefined) */
function pickChanged<T extends object>(next: T, saved: T): Partial<T> | undefined {
  const changed = Object.entries(next).filter(([key, value]) => saved[key as keyof T] !== value)
  return changed.length > 0 ? (Object.fromEntries(changed) as Partial<T>) : undefined
}

/**
 * 앱 설정: 닉네임 · 프로필 캐릭터 · 알림 설정 · 독서 목표
 * - 모바일: 전체 화면 (뒤로가기 + 제목, 아래 고정 저장 버튼). 캐릭터 선택 등은 바텀시트
 * - 웹(lg): 가운데 모달 560px. 캐릭터 선택 등은 같은 모달 안에서 화면 전환
 */
function AppSettingsSheet({
  nickname: initialNickname,
  goal: savedGoal,
  notificationSettings: savedNotification,
  hasLoadFailed,
  onRetryLoad,
  onSave,
  isSaving,
  saveErrorMessage,
  onClose,
  onLogout,
  onWithdraw,
}: AppSettingsSheetProps) {
  const titleId = useId()
  const { dialogRef, trapFocus } = useModal(onClose)
  const backdropProps = useBackdropClose(onClose)
  const [step, setStep] = useState<Step>('main')
  // 아직 안 바꾼 항목은 서버 값 그대로 (다시 연 사이 저장이 끝나도 맞게)
  const [editedNickname, setEditedNickname] = useState<string | null>(null)
  const nickname = editedNickname ?? initialNickname
  const [editedGoal, setEditedGoal] = useState<string | null>(null)
  const savedGoalText = String(savedGoal?.target ?? '')
  const goal = editedGoal ?? savedGoalText
  const target = Number(goal)
  const isGoalChanged = goal !== savedGoalText
  const isGoalValid = !isGoalChanged || (target >= 1 && target <= READING_GOAL_MAX)
  const [editedNotification, setEditedNotification] = useState<NotificationSettings | null>(null)
  const notification = editedNotification ?? savedNotification
  const isMountedRef = useRef(false)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])
  const savedProfileId = useProfileStore((state) => state.profile?.profileId ?? 1)
  const [editedProfileId, setEditedProfileId] = useState<ProfileId | null>(null)
  const profileId = editedProfileId ?? savedProfileId
  const [pendingProfileId, setPendingProfileId] = useState<ProfileId>(savedProfileId)

  const handleSave = () => {
    // TODO: 닉네임 검사 안내 시안 나오면 추가 (지금은 저장만 막음)
    if (nickname.trim().length < NICKNAME_MIN || !isGoalValid) return
    const changes: SettingsChanges = {
      profile: pickChanged(
        { nickname: nickname.trim(), profileId },
        { nickname: initialNickname, profileId: savedProfileId },
      ),
      notification:
        notification && savedNotification
          ? pickChanged(notification, savedNotification)
          : undefined,
      goal: isGoalChanged && savedGoal ? { year: savedGoal.year, target } : undefined,
    }
    onSave(changes, () => {
      // 뒤로가기로 이미 닫혔으면 또 닫지 않음
      if (isMountedRef.current) onClose()
    })
  }

  const openStep = (next: Exclude<Step, 'main'>) => {
    if (next === 'character') setPendingProfileId(profileId)
    setStep(next)
  }

  const backToMain = () => {
    // 잘못 입력한 목표는 적용하지 않고 원래 값으로
    if (!isGoalValid) setEditedGoal(null)
    setStep('main')
  }

  const stepBody: Record<Exclude<Step, 'main'>, ReactNode> = {
    character: <CharacterGrid selected={pendingProfileId} onSelect={setPendingProfileId} />,
    notification: notification && (
      <NotificationSettingsFields
        value={notification}
        onChange={setEditedNotification}
        labelClassName="sr-only"
      />
    ),
    goal: (
      <div className="flex flex-col gap-2">
        <label htmlFor="settings-goal" className="sr-only">
          연간 독서 목표
        </label>
        <div className={rowClass}>
          <input
            id="settings-goal"
            type="text"
            inputMode="numeric"
            value={goal}
            aria-invalid={!isGoalValid}
            aria-describedby="settings-goal-help"
            onChange={(event) => setEditedGoal(event.target.value.replace(/\D/g, '').slice(0, 3))}
            className={`bg-transparent outline-none ${rowTextClass}`}
          />
          <span className="text-m-label-m font-medium text-text-secondary lg:text-w-label-m">
            권
          </span>
        </div>
        <p
          id="settings-goal-help"
          className={`text-m-caption lg:text-w-caption min-[80rem]:text-caption ${isGoalValid ? 'text-text-weak' : 'text-text-error'}`}
        >
          {isGoalValid
            ? `올해 ${savedGoal?.finished ?? 0}권을 읽었어요. 목표를 바꾸면 마이페이지 진행률이 다시 계산돼요`
            : `1~${READING_GOAL_MAX}권 사이로 입력해주세요`}
        </p>
      </div>
    ),
  }

  const confirmStep = () => {
    if (step === 'character') setEditedProfileId(pendingProfileId)
    backToMain()
  }

  const subStep = step === 'main' ? null : step
  const loadMessage = hasLoadFailed ? '불러오지 못했어요 · 다시 시도' : '불러오는 중'
  const saveLabel = isSaving ? '저장하고 있어요' : '변경사항 저장하기'
  const saveError = saveErrorMessage && (
    <p role="alert" className="text-center text-m-caption text-text-error lg:text-w-caption">
      {saveErrorMessage}
    </p>
  )

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-surface-page lg:items-center lg:justify-center lg:bg-gray-900/50"
      {...backdropProps}
    >
      <div
        ref={dialogRef}
        onKeyDown={trapFocus}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex min-h-0 flex-1 flex-col outline-none lg:max-h-[calc(100dvh-64px)] lg:w-[560px] lg:flex-none lg:gap-6 lg:overflow-y-auto lg:rounded-3xl lg:bg-surface-page lg:px-8 lg:py-7 lg:shadow-modal"
      >
        {/* 웹에서 캐릭터 선택 등을 열면 같은 모달 안에서 화면이 바뀜 */}
        <header
          className={`flex h-14 shrink-0 items-center gap-2 pr-6 pl-4 lg:h-auto lg:gap-2 lg:px-0 ${subStep ? 'lg:hidden' : ''}`}
        >
          <button type="button" aria-label="뒤로" onClick={onClose} className="lg:hidden">
            <img src={icBack} alt="" className="size-6" />
          </button>
          <h2 id={titleId} className="flex-1 text-m-head-m text-text-default lg:text-w-head-m">
            앱 설정
          </h2>
          <button type="button" aria-label="닫기" onClick={onClose} className="hidden lg:block">
            <img src={icClose} alt="" className="size-7" />
          </button>
        </header>

        <div
          className={`scrollbar-slim flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-6 pt-2 pb-[140px] lg:overflow-visible lg:p-0 ${subStep ? 'lg:hidden' : ''}`}
        >
          {/* 저장 중에 더 바꾼 값이 사라지지 않게 입력을 막음 */}
          <fieldset disabled={isSaving} className="contents">
            {/* 모바일: 가운데 세로 / 웹: 왼쪽 가로 */}
            <div className="flex flex-col items-center gap-2 lg:flex-row lg:gap-5">
              <CharacterAvatar profileId={profileId} className="size-24" />
              <p className="text-m-head-m font-medium text-text-default lg:font-semibold">
                {nickname.trim() || initialNickname}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="settings-nickname" className={sectionLabelClass}>
                닉네임 변경
              </label>
              <div className={rowClass}>
                <input
                  id="settings-nickname"
                  type="text"
                  value={nickname}
                  maxLength={NICKNAME_MAX}
                  onChange={(event) => setEditedNickname(event.target.value)}
                  autoComplete="off"
                  aria-describedby="settings-nickname-help"
                  className={`bg-transparent outline-none ${rowTextClass}`}
                />
                <img src={icPen} alt="" className="size-[18px] shrink-0" />
              </div>
              <p
                id="settings-nickname-help"
                className="text-m-caption text-text-weak lg:text-w-caption min-[80rem]:text-caption"
              >
                {NICKNAME_MIN}~{NICKNAME_MAX}자로 입력해주세요
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className={sectionLabelClass}>프로필 캐릭터 변경</h3>
              <button type="button" onClick={() => openStep('character')} className={rowClass}>
                <CharacterAvatar profileId={profileId} className="size-6 lg:size-[26px]" />
                <span className={rowTextClass}>캐릭터 선택하기</span>
                <img src={icRight} alt="" className="size-4 lg:size-[18px]" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className={sectionLabelClass}>기타</h3>
              <button
                type="button"
                // 못 불러왔으면 누를 때 다시 불러옴
                onClick={() => (hasLoadFailed ? onRetryLoad() : openStep('notification'))}
                disabled={!notification && !hasLoadFailed}
                className={rowClass}
              >
                <span className={rowTextClass}>알림 설정</span>
                <span className="text-m-body-m font-medium text-text-weak-brown lg:text-w-body-m">
                  {notification ? getNotificationSummary(notification) : loadMessage}
                </span>
                <img src={icRight} alt="" className="size-4 lg:size-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => (hasLoadFailed ? onRetryLoad() : openStep('goal'))}
                disabled={!savedGoal && !hasLoadFailed}
                className={rowClass}
              >
                <span className={rowTextClass}>독서 목표</span>
                <span className="text-m-body-m font-medium text-text-weak-brown lg:text-w-body-m">
                  {savedGoal ? (goal ? `연 ${goal}권` : '정하지 않음') : loadMessage}
                </span>
                <img src={icRight} alt="" className="size-4 lg:size-[18px]" />
              </button>
              <div className="flex items-center gap-3 px-1 pt-1">
                <button
                  type="button"
                  onClick={onLogout}
                  className="text-caption text-text-weak-brown lg:hidden"
                >
                  로그아웃
                </button>
                <span aria-hidden className="text-caption font-normal text-border-strong lg:hidden">
                  |
                </span>
                <button
                  type="button"
                  onClick={onWithdraw}
                  className="text-caption text-text-weak lg:text-m-body-m lg:font-medium"
                >
                  회원 탈퇴
                </button>
              </div>
            </div>
          </fieldset>

          {saveError && <div className="hidden lg:block">{saveError}</div>}
          <div className="hidden gap-2.5 lg:flex">
            <button
              type="button"
              onClick={onClose}
              className="h-14 w-[162px] rounded-2xl bg-action-white text-w-label-l/6 font-medium text-text-secondary"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving}
              className="h-14 flex-1 rounded-2xl bg-action-green text-w-label-l/6 font-medium text-text-contrast disabled:bg-action-disabled"
            >
              {saveLabel}
            </button>
          </div>
        </div>

        {/* 모바일: 아래 고정 저장 버튼 (위쪽은 글이 비치지 않게 흐려지는 그라데이션) */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 h-[140px] bg-gradient-to-b from-surface-page/0 to-surface-page px-6 pt-8 lg:hidden ${subStep ? 'hidden' : ''}`}
        >
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="pointer-events-auto h-14 w-full rounded-2xl bg-action-green text-m-body-l/[26px] font-semibold text-text-contrast disabled:bg-action-disabled"
          >
            {saveLabel}
          </button>
          {saveError && <div className="pt-1.5">{saveError}</div>}
        </div>

        {subStep && (
          <SubStep
            title={STEP_TITLE[subStep]}
            onBack={backToMain}
            onClose={onClose}
            isConfirmDisabled={subStep === 'goal' && !isGoalValid}
            confirmLabel={subStep === 'character' ? '선택 완료' : '적용하기'}
            onConfirm={confirmStep}
          >
            {stepBody[subStep]}
          </SubStep>
        )}
      </div>
    </div>
  )
}

type SubStepProps = {
  title: string
  onBack: () => void
  onClose: () => void
  confirmLabel: string
  isConfirmDisabled: boolean
  onConfirm: () => void
  children: ReactNode
}

/** 모바일: 앱 설정 위 바텀시트 / 웹: 모달 안 화면 전환 (뒤로 + 제목 + 닫기) */
function SubStep({
  title,
  onBack,
  onClose,
  confirmLabel,
  isConfirmDisabled,
  onConfirm,
  children,
}: SubStepProps) {
  return (
    <div className="absolute inset-0 z-10 flex items-end bg-gray-900/50 lg:static lg:block lg:bg-transparent">
      <div className="flex w-full flex-col gap-4 rounded-t-3xl bg-surface-page px-6 pt-3 pb-[52px] lg:gap-6 lg:rounded-none lg:p-0">
        <div className="flex justify-center lg:hidden">
          <span className="h-1 w-[84px] rounded-xl bg-[#c8c8b8]" />
        </div>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="뒤로" onClick={onBack} className="hidden lg:block">
            <img src={icBack} alt="" className="size-6" />
          </button>
          <h3 className="flex-1 text-m-label-l text-text-default lg:text-w-head-m">{title}</h3>
          {/* 모바일 X는 바텀시트만 닫기, 웹 X는 앱 설정 전체 닫기 (시안) */}
          <button type="button" aria-label="닫기" onClick={onBack} className="lg:hidden">
            <img src={icClose} alt="" className="size-6" />
          </button>
          <button type="button" aria-label="닫기" onClick={onClose} className="hidden lg:block">
            <img src={icClose} alt="" className="size-7" />
          </button>
        </div>
        {children}
        <button
          type="button"
          onClick={onConfirm}
          disabled={isConfirmDisabled}
          className="h-14 w-full rounded-2xl bg-action-green disabled:bg-action-disabled text-m-body-l/[26px] font-semibold text-text-contrast lg:text-w-label-l/6 lg:font-semibold"
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  )
}

type CharacterGridProps = {
  selected: ProfileId
  onSelect: (id: ProfileId) => void
}

/** 책짹이 6개 (3개씩 2줄). 선택한 캐릭터는 초록 테두리 + 체크 */
function CharacterGrid({ selected, onSelect }: CharacterGridProps) {
  return (
    <div
      role="radiogroup"
      aria-label="프로필 캐릭터"
      className="mx-auto grid grid-cols-3 gap-x-8 gap-y-5 lg:gap-y-4"
    >
      {PROFILE_OPTIONS.map((id) => {
        const isSelected = id === selected
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`책짹이 ${id}`}
            onClick={() => onSelect(id)}
            className="relative size-[76px] lg:size-24"
          >
            <CharacterAvatar
              profileId={id}
              className={`size-full ${isSelected ? 'border-2 border-action-green lg:border-[3px]' : ''}`}
            />
            {isSelected && (
              <span className="absolute right-0 bottom-0 flex size-[25px] items-center justify-center rounded-full border border-surface-white bg-action-green lg:size-[27px] lg:border-2">
                <img src={icCheckWhite} alt="" className="size-[15px] lg:size-4" />
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

export default AppSettingsSheet
