import { type ReactNode } from 'react'
import { useParams } from 'react-router-dom'
import { ApiError } from '@/api/client'
import LoadState from '@/components/shared/LoadState'
import NotFound from '@/components/shared/NotFound'
import { useRoom } from '@/hooks/useRoom'
import type { RoomDetail } from '@/types/room'

type RoomLoadProps = {
  children: (room: RoomDetail, markEnded: () => void) => ReactNode
}

/** 주소의 방(:roomId)을 불러와서 보여줌 (불러오는 중 · 실패 · 없는 방 · 참여하지 않은 방 안내) */
function RoomLoad({ children }: RoomLoadProps) {
  const { roomId } = useParams()
  // 방이 바뀌면 이전 방이 보이지 않게 새로 시작
  return (
    <RoomLoadView key={roomId} roomId={Number(roomId)}>
      {children}
    </RoomLoadView>
  )
}

function RoomLoadView({ roomId, children }: RoomLoadProps & { roomId: number }) {
  const { room, status, error, reload, markEnded } = useRoom(roomId)

  if (room) return children(room, markEnded)

  const isNotMember = error instanceof ApiError && error.code === 'ROOM_NOT_MEMBER'
  const isMissing = error instanceof ApiError && (error.status === 404 || error.status === 400)
  if (isNotMember || isMissing) {
    return (
      <NotFound
        message={isNotMember ? '참여하지 않은 교환독서방이에요' : '교환독서방을 찾을 수 없어요'}
        to="/rooms"
        label="교환독서 목록으로"
      />
    )
  }

  return (
    <main className="bg-surface-page">
      <LoadState
        status={status === 'error' ? 'error' : 'loading'}
        loadingMessage="교환독서방을 불러오고 있어요"
        errorMessage="교환독서방을 불러오지 못했어요"
        onRetry={reload}
        className="min-h-dvh"
      />
    </main>
  )
}

export default RoomLoad
