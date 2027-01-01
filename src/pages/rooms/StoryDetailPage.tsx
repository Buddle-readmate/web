import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import icBack from '@/assets/icons/ic-back.svg'
import icChevronRight16 from '@/assets/icons/ic-chevron-right-16.svg'
import RoomLoad from '@/components/room/RoomLoad'
import StoryText from '@/components/room/StoryText'
import LoadState from '@/components/shared/LoadState'
import NotFound from '@/components/shared/NotFound'
import { useGoBack } from '@/hooks/useGoBack'
import { useRoomStories } from '@/hooks/useRoomStories'
import type { RoomDetail, Story, StoryLinkState } from '@/types/room'
import { formatPageRange, getStoriesInRange, sortRanges } from '@/utils/room'

function StoryDetailPage() {
  const { storyId } = useParams()
  return <RoomLoad>{(room) => <StoryDetailRoom room={room} storyId={Number(storyId)} />}</RoomLoad>
}

type StoryDetailRoomProps = {
  room: RoomDetail
  storyId: number
}

function StoryDetailRoom({ room, storyId }: StoryDetailRoomProps) {
  const { stories, status, reload } = useRoomStories(room.id)
  if (status !== 'ready') {
    return (
      <main className="bg-surface-page">
        <LoadState
          status={status}
          loadingMessage="이야기를 불러오고 있어요"
          errorMessage="이야기를 불러오지 못했어요"
          onRetry={reload}
          className="min-h-dvh"
        />
      </main>
    )
  }

  const story = stories.find((item) => item.id === storyId)
  if (!story) {
    return (
      <NotFound message="이야기를 찾을 수 없어요" to={`/rooms/${room.id}`} label="교환독서방으로" />
    )
  }

  // 다른 이야기로 바뀌면 가림 상태를 새로 시작
  return <StoryDetailView key={story.id} room={room} story={story} stories={stories} />
}

type StoryDetailViewProps = {
  room: RoomDetail
  story: Story
  stories: Story[]
}

/**
 * 페이지별 이야기 상세
 * - 모바일: 이야기 내용
 * - 웹: 왼쪽 구간별 이야기 목록 + 오른쪽 이야기 내용
 */
function StoryDetailView({ room, story, stories }: StoryDetailViewProps) {
  // 주소로 바로 들어와 앱 안 이전 기록이 없으면 방으로
  const goBack = useGoBack(`/rooms/${room.id}`)
  const location = useLocation()

  // 아직 안 읽은 쪽의 이야기는 교환독서방처럼 "눌러서 확인하기"를 거쳐야 보임
  // (방 화면에서 이미 확인하고 들어왔으면 바로 보임)
  const myPage = room.members.find((member) => member.id === room.myId)?.readPage ?? 0
  const isUnreadStory = story.page > myPage
  const [isStoryRevealed, setIsStoryRevealed] = useState(
    () => !isUnreadStory || Boolean((location.state as StoryLinkState | null)?.revealed),
  )
  const isStoryHidden = !isStoryRevealed

  return (
    <div className="min-h-dvh bg-surface-page lg:flex">
      {/* ───────── 웹: 왼쪽 구간별 이야기 목록 ───────── */}
      <aside className="hidden shrink-0 flex-col gap-6 overflow-y-auto border-r-[1.5px] border-border-default pt-[52px] pr-10 pb-10 pl-10 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[360px] desktop:w-[482px] desktop:pl-[100px]">
        <header className="flex h-14 shrink-0 items-center gap-2">
          <button type="button" aria-label="뒤로" onClick={goBack} className="flex">
            <img src={icBack} alt="" width={28} height={28} className="size-7" />
          </button>
          <h1 className="text-w-head-m text-text-default">페이지별 이야기</h1>
        </header>
        <StoryNav
          room={room}
          stories={stories}
          currentId={story.id}
          isCurrentRevealed={isStoryRevealed}
        />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* ───────── 모바일: 위쪽 질문 ───────── */}
        <div className="bg-surface-gray-light lg:hidden">
          <header className="flex h-14 items-center gap-2 px-6">
            <button type="button" aria-label="뒤로" onClick={goBack} className="flex">
              <img src={icBack} alt="" width={24} height={24} className="size-6" />
            </button>
            <h1 className="text-m-head-m text-text-default">페이지별 이야기</h1>
          </header>
          <div className="flex items-start gap-5 px-6 py-5">
            <div className="relative min-w-0 flex-1 rounded-[20px] bg-surface-white p-5 drop-shadow-bubble-m">
              {isStoryHidden ? (
                <button
                  type="button"
                  onClick={() => setIsStoryRevealed(true)}
                  className="flex w-full flex-col items-center gap-0.5 py-2"
                >
                  <span className="text-m-body-m font-medium text-gray-600">
                    P. {story.page} · 아직 읽지 않은 범위예요
                  </span>
                  <span className="text-m-label-m text-text-secondary">눌러서 확인하기</span>
                </button>
              ) : (
                <StoryText story={story} className="text-m-body-l font-medium text-text-default" />
              )}
            </div>
          </div>
        </div>

        {/* ───────── 생각 목록 + 입력창 ───────── */}
        <main className="flex flex-1 flex-col px-6 pb-[140px] lg:px-10 lg:pt-[52px] lg:pb-10 desktop:pr-[100px] desktop:pl-[72px]">
          {/* 웹: 지금 보고 있는 이야기 (스크린리더용, 화면에는 왼쪽 목록에 표시) */}
          <h2 className="sr-only">
            P. {story.page} {isStoryHidden ? '아직 읽지 않은 범위예요' : `에서 ${story.question}`}
          </h2>

          {isStoryHidden ? (
            // 안 읽은 쪽 이야기: 확인하기 전에는 생각 목록·입력창도 보여주지 않음
            <div className="flex flex-col items-center gap-0.5 py-[88px] text-center lg:py-[200px]">
              <p className="text-m-body-l font-medium text-text-secondary lg:text-w-body-m lg:font-medium lg:text-gray-600">
                아직 읽지 않은 범위의 이야기예요
              </p>
              <button
                type="button"
                onClick={() => setIsStoryRevealed(true)}
                className="hidden text-w-label-m text-text-secondary lg:block"
              >
                눌러서 확인하기
              </button>
            </div>
          ) : (
            <>
              <div className="hidden rounded-[20px] bg-surface-gray-light p-6 lg:block">
                <StoryText
                  story={story}
                  className="text-w-body-l-medium font-medium text-text-default"
                />
              </div>
              {/* TODO: 생각 목록·작성 API 나오면 ThoughtList·ThoughtInput 연결 */}
              <p className="py-[88px] text-center text-m-body-l text-text-weak lg:text-w-body-l">
                생각 남기기는 아직 준비 중이에요
              </p>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

type StoryNavProps = {
  room: RoomDetail
  stories: Story[]
  currentId: number
  /** 지금 이야기를 "눌러서 확인하기"로 연 경우 목록에서도 내용 보여줌 */
  isCurrentRevealed: boolean
}

/**
 * 웹: 쪽 구간별로 묶은 이야기 목록 (지금 이야기 초록 테두리, 구간 접기)
 * 아직 안 읽은 쪽의 이야기는 교환독서방처럼 내용을 가림
 * (눌러서 열면 이야기 화면에서 한 번 더 "눌러서 확인하기"를 거침)
 */
function StoryNav({ room, stories, currentId, isCurrentRevealed }: StoryNavProps) {
  const [closedStarts, setClosedStarts] = useState<Set<number>>(() => new Set())
  const myPage = room.members.find((member) => member.id === room.myId)?.readPage ?? 0
  const isUnread = (story: Story) =>
    !(story.id === currentId && isCurrentRevealed) && story.page > myPage
  const groups = sortRanges(room.pageRanges, 'desc')
    .map((range) => ({ range, items: getStoriesInRange(stories, range, 'desc') }))
    .filter((group) => group.items.length > 0)

  const toggle = (start: number) => {
    setClosedStarts((prev) => {
      const next = new Set(prev)
      if (next.has(start)) next.delete(start)
      else next.add(start)
      return next
    })
  }

  return (
    <nav aria-label="페이지별 이야기 목록" className="flex flex-col gap-7">
      {groups.map(({ range, items }) => {
        const isOpen = !closedStarts.has(range.start)
        const listId = `story-range-${range.start}`
        return (
          <section key={range.start} className="flex flex-col gap-4">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={listId}
              onClick={() => toggle(range.start)}
              className="flex items-center justify-between rounded-full bg-surface-gray-light px-3 py-1 text-m-body-m font-medium text-text-secondary"
            >
              {formatPageRange(range, 'mobile')}
              <img
                src={icChevronRight16}
                alt=""
                width={16}
                height={16}
                className={`size-4 ${isOpen ? '-rotate-90' : 'rotate-90'}`}
              />
            </button>
            <ul id={listId} hidden={!isOpen} className="flex flex-col gap-3">
              {items.map((item) => {
                const isCurrent = item.id === currentId
                return (
                  <li key={item.id}>
                    <Link
                      to={`/rooms/${room.id}/stories/${item.id}`}
                      // 목록에서 옮겨 다녀도 뒤로가기는 교환독서방으로
                      replace
                      aria-current={isCurrent ? 'page' : undefined}
                      className={`block rounded-[20px] px-5 pt-5 pb-4 text-w-body-l-medium font-medium break-keep [overflow-wrap:anywhere] drop-shadow-bubble-m ${isCurrent ? 'border-[1.5px] border-border-green bg-green-50 text-text-default' : 'bg-surface-white text-text-secondary'}`}
                    >
                      <span className="font-semibold text-text-green">P. {item.page}</span>{' '}
                      {isUnread(item) ? (
                        <span className="text-text-weak">아직 읽지 않은 범위예요</span>
                      ) : (
                        <>에서 {item.question}</>
                      )}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </nav>
  )
}

export default StoryDetailPage
