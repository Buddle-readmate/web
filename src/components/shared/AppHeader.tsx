import { Link, useNavigate } from 'react-router-dom'
import CharacterAvatar from '@/components/my/CharacterAvatar'
import icBellDot from '@/assets/icons/ic-bell-dot.svg'
import icBell from '@/assets/icons/ic-bell.svg'
import icSearch from '@/assets/icons/ic-search.svg'
import logoBuddleMobile from '@/assets/icons/logo-buddle-mobile.svg'
import logoBuddle from '@/assets/icons/logo-buddle.svg'

type AppHeaderProps = {
  hasUnreadNotification: boolean
  onOpenNotifications: () => void
  profileImageUrl?: string
}

/** 탭 화면 공용 상단 헤더 (로고 / 검색 · 알림 · 내 프로필) - 홈·캘린더·마이에서 사용 */
function AppHeader({
  hasUnreadNotification,
  onOpenNotifications,
  profileImageUrl,
}: AppHeaderProps) {
  const navigate = useNavigate()

  return (
    <header className="flex h-14 items-center justify-between px-6 lg:px-10 desktop:px-[100px]">
      {/* 로고 누르면 홈으로 */}
      <h1>
        <Link to="/" aria-label="Buddle 홈" className="block">
          {/* 시안 로고가 모바일(M/Header)·웹(W/Header)에서 모양이 달라 따로 씀 */}
          <img src={logoBuddleMobile} alt="" width={95} height={20} className="lg:hidden" />
          <img src={logoBuddle} alt="" width={112} height={24} className="hidden lg:block" />
        </Link>
      </h1>
      <div className="flex items-center gap-4 lg:gap-5">
        <button type="button" aria-label="책 검색" onClick={() => navigate('/search')}>
          <img src={icSearch} alt="" className="size-6 lg:size-7" />
        </button>
        <button
          type="button"
          aria-label={hasUnreadNotification ? '알림 (새 알림 있음)' : '알림'}
          onClick={onOpenNotifications}
        >
          <img
            src={hasUnreadNotification ? icBellDot : icBell}
            alt=""
            className="size-6 lg:size-7"
          />
        </button>
        <button type="button" aria-label="내 프로필" onClick={() => navigate('/my')}>
          {profileImageUrl ? (
            <img src={profileImageUrl} alt="" className="size-6 rounded-full lg:size-7" />
          ) : (
            <CharacterAvatar className="block size-6 lg:size-7" />
          )}
        </button>
      </div>
    </header>
  )
}

export default AppHeader
