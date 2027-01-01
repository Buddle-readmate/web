import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { logout as logoutRequest, withdraw as withdrawRequest } from '@/api/auth'
import { ApiError } from '@/api/client'
import {
  getMySettings,
  updateMyProfile,
  updateNotificationSettings,
  updateReadingGoal,
} from '@/api/users'
import AppHeader from '@/components/shared/AppHeader'
import AppSettingsSheet, { type SettingsChanges } from '@/components/my/AppSettingsSheet'
import CharacterAvatar from '@/components/my/CharacterAvatar'
import LogoutConfirmSheet from '@/components/my/LogoutConfirmSheet'
import MobileStats from '@/components/my/MobileStats'
import { applyAddedRecords, getMyStats } from '@/utils/my'
import NotificationModal from '@/components/shared/NotificationModal'
import SettingsList from '@/components/my/SettingsList'
import WebStatsCard from '@/components/my/WebStatsCard'
import WithdrawDialog from '@/components/my/WithdrawDialog'
import YearSelectButton from '@/components/my/YearSelectButton'
import YearSelectSheet from '@/components/my/YearSelectSheet'
import { useApiData } from '@/hooks/useApiData'
import { useAsyncAction } from '@/hooks/useAsyncAction'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { EXCHANGE_BOOKS_MOCK } from '@/mocks/calendar'
import { HOME_MOCK } from '@/mocks/home'
import { MY_PAGE_MOCK, MY_PAGE_MOCK_EMPTY } from '@/mocks/my'
import { useAuthStore } from '@/stores/authStore'
import { useProfileStore } from '@/stores/profileStore'
import { useReadingRecordStore } from '@/stores/readingRecordStore'

function MyPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // TODO: 마이페이지 API 연동 전까지 더미 데이터 (개발 중 /my?mock=empty 로 빈 상태 확인)
  const [baseData] = useState(() =>
    import.meta.env.DEV && searchParams.get('mock') === 'empty' ? MY_PAGE_MOCK_EMPTY : MY_PAGE_MOCK,
  )
  const setProfile = useProfileStore((state) => state.setProfile)
  const nickname = useProfileStore((state) => state.profile?.nickname ?? '')
  // 캘린더에서 추가한 기록까지 통계에 반영
  const addedRecords = useReadingRecordStore((state) => state.addedRecords)
  const data = applyAddedRecords(baseData, addedRecords, EXCHANGE_BOOKS_MOCK)
  // TODO: 연도별 통계 API 연동 (지금은 연도별 더미 데이터)
  const [year, setYear] = useState(data.years[0].year)
  const settings = useApiData(getMySettings)
  // 앱 설정(닉네임·캐릭터·알림·독서 목표)·연도 선택·로그아웃·탈퇴 확인은 ?sheet= 로 띄움 (뒤로가기로 닫힘)
  const sheet = useOverlayParam('sheet')
  // 알림은 홈으로 이동하지 않고 이 화면 위에 ?panel=notifications 로 띄움
  const panel = useOverlayParam('panel')
  const clearSession = useAuthStore((state) => state.clearSession)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [logoutError, setLogoutError] = useState<string | null>(null)
  // 확인 창이 뒤로가기로 닫혀도 진행 상태가 남아 탈퇴 요청이 두 번 가지 않게 여기서 관리
  const withdrawal = useAsyncAction()
  // 설정 창을 닫았다 다시 열어도 저장이 겹치지 않게 여기서 관리
  const saving = useAsyncAction()
  const yearData = data.byYear[year]
  const stats = getMyStats(yearData)

  // 바뀐 항목만 저장. 하나씩 저장할 때마다 반영해서, 중간에 실패하면 남은 것만 다시 보냄
  const saveSettings = async ({ profile, notification, goal }: SettingsChanges) => {
    if (profile) setProfile(await updateMyProfile(profile))
    if (notification) {
      const saved = await updateNotificationSettings(notification)
      settings.setData((prev) => prev && { ...prev, notification: saved })
    }
    if (goal) {
      const saved = await updateReadingGoal(goal.year, goal.target)
      settings.setData((prev) => prev && { ...prev, goal: saved })
    }
  }

  const openSettings = () => {
    saving.clearError()
    sheet.open('settings')
  }
  const openYear = () => sheet.open('year')
  const openLogout = () => {
    setLogoutError(null)
    sheet.open('logout')
  }
  const openWithdraw = () => {
    withdrawal.clearError()
    sheet.open('withdraw')
  }
  // TODO: 첫 기록 시작 동선 확정되면 맞추기 (지금은 교환독서 만들기로)
  const startReading = () => navigate('/rooms/new')
  const goLogin = () => navigate('/onboarding?step=login', { replace: true })
  const handleLogout = async () => {
    setIsLoggingOut(true)
    setLogoutError(null)
    try {
      await logoutRequest()
    } catch (error) {
      // 401이면 이미 로그인이 끝난 것이므로 그대로 로그아웃. 그 외에는 서버에 로그인이 남아 있어서 다시 시도하게 함
      if (!(error instanceof ApiError && error.status === 401)) {
        setLogoutError('로그아웃하지 못했어요. 잠시 후 다시 시도해 주세요.')
        setIsLoggingOut(false)
        return
      }
    }
    clearSession()
    goLogin()
  }
  const handleWithdraw = () =>
    withdrawal.run(async () => {
      await withdrawRequest()
      // 요청 중에 확인 창이나 이 화면을 벗어났어도 로그인 정보를 비우고 로그인 화면으로
      clearSession()
      goLogin()
    })

  return (
    <div>
      <div className="mx-auto max-w-[1440px]">
        {/* TODO: 알림 API 연동 시 공통 상태로 (지금은 홈과 같은 더미 데이터) */}
        <AppHeader
          hasUnreadNotification={HOME_MOCK.hasUnreadNotification}
          onOpenNotifications={() => panel.open('notifications')}
        />

        {/* 모바일 */}
        <main className="flex flex-col gap-[18px] px-6 pt-3 pb-6 lg:hidden">
          <section className="flex flex-col items-center gap-2.5">
            <CharacterAvatar className="size-24" />
            <h2 className="text-m-head-m font-medium text-text-default">{nickname}</h2>
          </section>

          <div className="flex items-center justify-between">
            <h3 className="text-m-label-l/7 font-semibold text-text-default">{year}년 독서 통계</h3>
            <YearSelectButton year={year} onClick={openYear} />
          </div>

          <MobileStats data={yearData} stats={stats} onStart={startReading} />

          <SettingsList
            onSettingsClick={openSettings}
            className="rounded-3xl bg-surface-gray-light px-5 py-1"
          />
        </main>

        {/* 웹 */}
        <main className="hidden flex-col gap-8 px-10 pt-9 pb-9 lg:flex desktop:px-[100px]">
          <h1 className="sr-only">마이페이지</h1>
          <div className="flex items-stretch gap-6">
            <aside className="flex w-[264px] shrink-0 flex-col gap-6 rounded-2xl bg-surface-gray-light px-5 pt-8 pb-5">
              <div className="flex flex-1 flex-col items-center justify-center gap-5">
                <CharacterAvatar className="size-[140px]" />
                <p className="text-w-label-m font-semibold text-text-default">{nickname}</p>
              </div>
              <SettingsList onSettingsClick={openSettings} onLogout={openLogout} />
            </aside>

            <WebStatsCard
              data={yearData}
              stats={stats}
              year={year}
              onYearClick={openYear}
              onStart={startReading}
              className="flex-1"
            />
          </div>
        </main>
      </div>

      {sheet.value === 'settings' && (
        <AppSettingsSheet
          nickname={nickname}
          goal={settings.data?.goal ?? null}
          notificationSettings={settings.data?.notification ?? null}
          hasLoadFailed={settings.status === 'error'}
          onRetryLoad={settings.reload}
          onLogout={openLogout}
          onWithdraw={openWithdraw}
          onSave={(changes, onSaved) => void saving.run(() => saveSettings(changes), onSaved)}
          isSaving={saving.isPending}
          saveErrorMessage={saving.errorMessage}
          onClose={sheet.close}
        />
      )}
      {sheet.value === 'year' && (
        <YearSelectSheet
          years={data.years}
          description="선택한 연도의 독서 통계를 보여줘요"
          selected={year}
          onSelect={(next) => {
            setYear(next)
            sheet.close()
          }}
          onClose={sheet.close}
        />
      )}

      {sheet.value === 'logout' && (
        <LogoutConfirmSheet
          onConfirm={handleLogout}
          onClose={sheet.close}
          isPending={isLoggingOut}
          errorMessage={logoutError}
        />
      )}

      {sheet.value === 'withdraw' && (
        <WithdrawDialog
          onConfirm={handleWithdraw}
          onClose={sheet.close}
          isPending={withdrawal.isPending}
          errorMessage={withdrawal.errorMessage}
        />
      )}

      {panel.value === 'notifications' && (
        <NotificationModal notifications={HOME_MOCK.notifications} onClose={panel.close} />
      )}
    </div>
  )
}

export default MyPage
