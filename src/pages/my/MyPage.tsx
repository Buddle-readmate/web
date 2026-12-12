import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AppHeader from '@/components/shared/AppHeader'
import CharacterAvatar from '@/components/my/CharacterAvatar'
import LogoutConfirmSheet from '@/components/my/LogoutConfirmSheet'
import MobileStats from '@/components/my/MobileStats'
import { applyAddedRecords, getMyStats } from '@/utils/my'
import NotificationModal from '@/components/shared/NotificationModal'
import NotificationSettingsSheet from '@/components/my/NotificationSettingsSheet'
import ProfileEditSheet from '@/components/my/ProfileEditSheet'
import SettingsList from '@/components/my/SettingsList'
import WebStatsCard from '@/components/my/WebStatsCard'
import YearSelectButton from '@/components/my/YearSelectButton'
import YearSelectSheet from '@/components/my/YearSelectSheet'
import { useOverlayParam } from '@/hooks/useOverlayParam'
import { EXCHANGE_BOOKS_MOCK } from '@/mocks/calendar'
import { HOME_MOCK } from '@/mocks/home'
import { MY_PAGE_MOCK, MY_PAGE_MOCK_EMPTY } from '@/mocks/my'
import { useAuthStore } from '@/stores/authStore'
import { useReadingRecordStore } from '@/stores/readingRecordStore'
import type { NotificationSettings } from '@/types/my'

function MyPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  // TODO: 마이페이지 API 연동 전까지 더미 데이터 (개발 중 /my?mock=empty 로 빈 상태 확인)
  const [baseData, setBaseData] = useState(() =>
    import.meta.env.DEV && searchParams.get('mock') === 'empty' ? MY_PAGE_MOCK_EMPTY : MY_PAGE_MOCK,
  )
  // 캘린더에서 추가한 기록까지 통계에 반영
  const addedRecords = useReadingRecordStore((state) => state.addedRecords)
  const data = applyAddedRecords(baseData, addedRecords, EXCHANGE_BOOKS_MOCK)
  // TODO: 연도별 통계 API 연동 (지금은 연도별 더미 데이터)
  const [year, setYear] = useState(data.years[0].year)
  // TODO: 알림 설정 API 연동 (지금은 화면 안에서만 저장)
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    newStory: true,
    reply: 'mine',
  })
  const notificationSummary = `${notificationSettings.newStory ? '새 이야기 · ' : ''}${
    notificationSettings.reply === 'mine' ? '내 이야기 답글' : '전체 답글'
  }`
  // 프로필 편집·연도 선택·알림 설정·로그아웃 확인은 ?sheet= 로 띄움 (뒤로가기로 닫힘)
  const sheet = useOverlayParam('sheet')
  // 알림은 홈으로 이동하지 않고 이 화면 위에 ?panel=notifications 로 띄움
  const panel = useOverlayParam('panel')
  const logout = useAuthStore((state) => state.logout)
  const yearData = data.byYear[year]
  const stats = getMyStats(yearData)
  const thisYearData = data.byYear[data.years[0].year]

  const openProfile = () => sheet.open('profile')
  const openYear = () => sheet.open('year')
  const openNotificationSettings = () => sheet.open('notification-settings')
  const openLogout = () => sheet.open('logout')
  // TODO: 첫 기록 시작 동선 확정되면 맞추기 (지금은 교환독서 만들기로)
  const startReading = () => navigate('/rooms/new')
  const handleLogout = () => {
    logout()
    navigate('/onboarding?step=login', { replace: true })
  }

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
          <section className="flex flex-col items-center gap-1.5 pt-2">
            <CharacterAvatar className="size-24 bg-gray-200" />
            <h2 className="text-m-head-m text-text-default">{data.nickname}</h2>
            <button
              type="button"
              onClick={openProfile}
              className="rounded-full border-[1.5px] border-border-strong bg-surface-white px-3.5 py-2 text-m-label-s text-text-default"
            >
              프로필 편집
            </button>
          </section>

          <div className="flex items-center justify-between">
            <h3 className="text-m-head-m text-text-default">{year}년 독서 통계</h3>
            <YearSelectButton year={year} onClick={openYear} />
          </div>

          <MobileStats data={yearData} stats={stats} onStart={startReading} />

          <SettingsList
            yearlyGoal={data.yearlyGoal}
            notificationSummary={notificationSummary}
            onNotificationClick={openNotificationSettings}
            onGoalClick={openProfile}
            onLogout={openLogout}
            className="rounded-3xl bg-surface-gray-light px-5 py-1"
          />
        </main>

        {/* 웹 */}
        <main className="hidden flex-col gap-8 px-10 pt-9 pb-9 lg:flex desktop:px-[100px]">
          <div className="flex flex-col gap-1">
            <h2 className="text-w-head-l text-text-default">마이페이지</h2>
            <p className="text-[16px] leading-[22px] tracking-[-0.3px] text-text-secondary">
              프로필 · 독서 통계 · 설정
            </p>
          </div>

          <div className="flex items-stretch gap-6">
            <aside className="flex w-[264px] shrink-0 flex-col gap-6 rounded-2xl bg-surface-gray-light px-5 py-8">
              <div className="flex flex-1 flex-col items-center justify-center gap-5">
                <CharacterAvatar className="size-[140px] bg-gray-200" />
                <p className="text-w-label-m text-text-default">{data.nickname}</p>
                <button
                  type="button"
                  onClick={openProfile}
                  className="rounded-2xl border-[1.5px] border-border-strong bg-surface-white px-5 py-3 text-w-label-s text-text-default"
                >
                  프로필 편집
                </button>
              </div>
              <SettingsList
                yearlyGoal={data.yearlyGoal}
                notificationSummary={notificationSummary}
                onNotificationClick={openNotificationSettings}
                onGoalClick={openProfile}
                onLogout={openLogout}
              />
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

      {sheet.value === 'profile' && (
        <ProfileEditSheet
          nickname={data.nickname}
          yearlyGoal={data.yearlyGoal}
          finishedThisYear={thisYearData.stats.finished}
          onSave={(profile) => {
            // TODO: 프로필 저장 API 연동
            setBaseData((prev) => ({ ...prev, ...profile }))
            sheet.close()
          }}
          onClose={sheet.close}
        />
      )}
      {sheet.value === 'year' && (
        <YearSelectSheet
          years={data.years}
          selected={year}
          onSelect={(next) => {
            setYear(next)
            sheet.close()
          }}
          onClose={sheet.close}
        />
      )}

      {sheet.value === 'notification-settings' && (
        <NotificationSettingsSheet
          settings={notificationSettings}
          onSave={(settings) => {
            setNotificationSettings(settings)
            sheet.close()
          }}
          onClose={sheet.close}
        />
      )}
      {sheet.value === 'logout' && (
        <LogoutConfirmSheet onConfirm={handleLogout} onClose={sheet.close} />
      )}

      {panel.value === 'notifications' && (
        <NotificationModal notifications={HOME_MOCK.notifications} onClose={panel.close} />
      )}
    </div>
  )
}

export default MyPage
