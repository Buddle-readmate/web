import profile1Avatar from '@/assets/characters/profile/profile-1-avatar.svg'
import profile1Tile from '@/assets/characters/profile/profile-1-tile.svg'
import profile2Avatar from '@/assets/characters/profile/profile-2-avatar.svg'
import profile2Tile from '@/assets/characters/profile/profile-2-tile.svg'
import profile3Avatar from '@/assets/characters/profile/profile-3-avatar.svg'
import profile3Tile from '@/assets/characters/profile/profile-3-tile.svg'
import profile4Avatar from '@/assets/characters/profile/profile-4-avatar.svg'
import profile4Tile from '@/assets/characters/profile/profile-4-tile.svg'
import profile5Avatar from '@/assets/characters/profile/profile-5-avatar.svg'
import profile5Tile from '@/assets/characters/profile/profile-5-tile.svg'
import profile6Avatar from '@/assets/characters/profile/profile-6-avatar.svg'
import profile6Tile from '@/assets/characters/profile/profile-6-tile.svg'

// 닉네임·프로필 캐릭터 설정 (회원가입, 마이페이지 프로필 수정에서 같이 사용)
export const NICKNAME_MIN = 2
export const NICKNAME_MAX = 10

// 연간 독서 목표로 정할 수 있는 최대 권수
export const READING_GOAL_MAX = 365

export const PROFILE_OPTIONS = [1, 2, 3, 4, 5, 6] as const

export type ProfileId = (typeof PROFILE_OPTIONS)[number]

/**
 * 책짹이 프로필 그림 (피그마 BX 일러스트 섹션 순서)
 * - tile: 회원가입 캐릭터 고르기 네모 칸
 * - avatar: 동그란 프로필 (헤더·미리보기·마이페이지)
 */
export const PROFILE_IMAGES: Record<ProfileId, { tile: string; avatar: string }> = {
  1: { tile: profile1Tile, avatar: profile1Avatar },
  2: { tile: profile2Tile, avatar: profile2Avatar },
  3: { tile: profile3Tile, avatar: profile3Avatar },
  4: { tile: profile4Tile, avatar: profile4Avatar },
  5: { tile: profile5Tile, avatar: profile5Avatar },
  6: { tile: profile6Tile, avatar: profile6Avatar },
}
