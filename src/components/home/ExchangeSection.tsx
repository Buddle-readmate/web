import { useNavigate } from 'react-router-dom'
import homeInviteChakjjaki from '@/assets/illustrations/home-invite-chakjjaki.svg'
import ExchangeCard from '@/components/home/ExchangeCard'
import ExchangeCarousel from '@/components/home/ExchangeCarousel'
import SectionHeader from '@/components/home/SectionHeader'
import LoadState from '@/components/shared/LoadState'
import type { RoomSummary } from '@/types/room'

type ExchangeSectionProps = {
  /** 진행 중인 방 */
  rooms: RoomSummary[]
  status: 'loading' | 'ready' | 'error'
  onRetry: () => void
  className?: string
}

/** 진행 중인 교환독서 (모바일: 가로 스크롤 / 웹: 한 장씩 넘기는 카드 + 점) */
function ExchangeSection({ rooms, status, onRetry, className = '' }: ExchangeSectionProps) {
  const navigate = useNavigate()
  const goRooms = () => navigate('/rooms')

  return (
    <section className={`flex min-w-0 flex-col gap-3 lg:gap-4 ${className}`}>
      <SectionHeader title="진행 중인 교환독서" count={rooms.length} onMore={goRooms} />

      {status !== 'ready' ? (
        <LoadState
          status={status}
          loadingMessage="교환독서를 불러오고 있어요"
          errorMessage="교환독서를 불러오지 못했어요"
          onRetry={onRetry}
          className="min-h-32 rounded-2xl bg-surface-gray-light lg:h-[194px]"
        />
      ) : rooms.length === 0 ? (
        <div className="relative flex min-h-32 flex-col gap-3.5 rounded-2xl bg-surface-green p-4 lg:h-[194px] lg:justify-between lg:gap-0 lg:p-6">
          {/* 모바일: 오른쪽 위 책 읽는 책짹이 둘 */}
          <img
            src={homeInviteChakjjaki}
            alt=""
            width={129}
            height={56}
            className="absolute top-3.5 right-[23px] lg:hidden"
          />
          {/* 좁은 화면에서도 글자가 오른쪽 그림과 겹치지 않게 그림 폭만큼 비움 */}
          <div className="flex flex-col pr-[140px] lg:gap-1 lg:pr-0">
            <h3 className="text-m-label-l text-text-default lg:text-w-label-l">
              책짹이를 초대해요
            </h3>
            <p className="text-m-body-m text-text-secondary lg:text-w-body-m">
              친구와 생각을 공유해보세요
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/rooms/new')}
            className="flex h-9 items-center justify-center rounded-2xl bg-action-green text-m-label-s text-text-contrast lg:h-12 lg:text-w-label-s"
          >
            교환독서 시작하기
          </button>
        </div>
      ) : (
        <>
          {/* 모바일: 가로 스크롤, 화면 끝까지 보이도록 좌우 여백만큼 확장 */}
          <ul className="-mx-6 flex gap-3 overflow-x-auto px-6 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
            {rooms.map((room) => (
              // 시안: 2개 이상이면 카드 폭 = 화면 폭 − 60 (390 → 330)
              <li
                key={room.id}
                className={rooms.length === 1 ? 'w-full' : 'w-[calc(100vw-60px)] shrink-0'}
              >
                <ExchangeCard room={room} className="w-full" />
              </li>
            ))}
          </ul>

          {/* 웹: 한 장씩 넘기기 (자동 5초 / 끌기 / 트랙패드 / 점) */}
          <div className="hidden lg:block">
            <ExchangeCarousel rooms={rooms} />
          </div>
        </>
      )}
    </section>
  )
}

export default ExchangeSection
