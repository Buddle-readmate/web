import { Link } from 'react-router-dom'
import MemberAvatars from '@/components/room/MemberAvatars'
import StoryText from '@/components/room/StoryText'
import type { Story, StoryLinkState } from '@/types/room'

type StoryBubbleProps = {
  roomId: number
  story: Story
  /** 내가 아직 안 읽은 쪽의 이야기 → 가려서 보여주기 */
  isHidden: boolean
  onReveal: () => void
}

/** "예진, 효정 외 2명" */
function formatParticipants({ participants, participantCount }: Story) {
  if (participantCount === 0) return '아직 남긴 생각이 없어요'
  const names = participants.map((member) => member.nickname)
  const rest = participantCount - names.length
  return rest > 0 ? `${names.join(', ')} 외 ${rest}명` : names.join(', ')
}

const actionClassName =
  'flex h-9 w-[124px] shrink-0 items-center justify-center rounded-2xl text-m-label-s lg:w-[156px] lg:text-w-label-s'

/**
 * 페이지별 이야기 말풍선
 * - 시안의 작성자(왼쪽 프로필·오른쪽 내 글)와 생각 남긴 날짜는 서버 응답에 없어 뺌
 * - 안 읽은 쪽: 흐리게 가리고 눌러야 보임
 */
function StoryBubble({ roomId, story, isHidden, onReveal }: StoryBubbleProps) {
  const storyUrl = `/rooms/${roomId}/stories/${story.id}`
  // 버튼이 보인다는 건 안 가려졌거나 "눌러서 확인하기"로 이미 연 것 → 상세에서 다시 가리지 않게
  const revealedState: StoryLinkState = { revealed: true }

  return (
    <div
      className={`relative flex min-w-0 flex-col gap-2 rounded-[20px] bg-surface-white px-5 pt-5 pb-4 drop-shadow-bubble-m lg:drop-shadow-bubble-w lg:max-w-[640px]`}
    >
      <div aria-hidden={isHidden} className="flex flex-col gap-2">
        <StoryText
          story={story}
          className="text-m-body-l font-medium text-text-default lg:text-w-body-l-medium lg:font-medium"
        />

        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <MemberAvatars members={story.participants} total={story.participantCount} />
            <span className="hidden truncate text-w-caption text-text-weak lg:inline">
              {formatParticipants(story)}
            </span>
          </div>

          {isHidden ? (
            // 가려진 동안 버튼 자리만 차지 (시안: 투명 버튼)
            <span className={`${actionClassName} invisible`} />
          ) : (
            <Link
              to={storyUrl}
              state={revealedState}
              className={`${actionClassName} border border-border-default bg-action-white text-text-secondary`}
            >
              {story.hasMyThought ? '내 생각 보기' : '이야기 보기'}
            </Link>
          )}
        </div>
      </div>

      {isHidden && (
        <button
          type="button"
          onClick={onReveal}
          className="absolute inset-0 flex flex-col items-center justify-center gap-0.5 rounded-[20px] bg-surface-white/70 backdrop-blur-[3px]"
        >
          <span className="text-m-body-m font-medium text-gray-600 lg:text-w-body-m lg:font-medium">
            아직 읽지 않은 범위예요
          </span>
          <span className="text-m-label-m text-text-secondary lg:text-w-label-m">
            눌러서 확인하기
          </span>
        </button>
      )}
    </div>
  )
}

export default StoryBubble
