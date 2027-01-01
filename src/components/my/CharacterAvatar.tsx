import { PROFILE_IMAGES, type ProfileId } from '@/constants/profile'
import { useProfileStore } from '@/stores/profileStore'

type CharacterAvatarProps = {
  /** 보여줄 책짹이 (없으면 내가 고른 책짹이) */
  profileId?: ProfileId
  /** 원 크기 (예: 'size-24') */
  className?: string
}

/** 동그란 책짹이 프로필 */
function CharacterAvatar({ profileId, className = '' }: CharacterAvatarProps) {
  const myProfileId = useProfileStore((state) => state.profile?.profileId ?? 1)
  return (
    <img
      src={PROFILE_IMAGES[profileId ?? myProfileId].avatar}
      alt=""
      className={`shrink-0 rounded-full ${className}`}
    />
  )
}

export default CharacterAvatar
