import { apiRequest } from '@/api/client'
import type { ProfileId } from '@/constants/profile'
import type { NotificationSettings } from '@/types/my'
import type { UserProfile } from '@/types/user'

/** 서버에 저장하는 책짹이 값 */
export type ProfileImage = `CHARACTER_${ProfileId}`

type UserProfileResponse = {
  userId: number
  /** 가입 전이면 null */
  nickname: string | null
  profileImage: ProfileImage | null
  onboarded: boolean
}

const toProfileImage = (id: ProfileId): ProfileImage => `CHARACTER_${id}`

/** 아직 책짹이를 안 고른 회원은 1번 */
export function toProfileId(image: ProfileImage | null) {
  return image ? (Number(image.replace('CHARACTER_', '')) as ProfileId) : 1
}

function toUserProfile(response: UserProfileResponse): UserProfile {
  return {
    id: response.userId,
    nickname: response.nickname ?? '',
    profileId: toProfileId(response.profileImage),
    onboarded: response.onboarded,
  }
}

export async function getMyProfile() {
  return toUserProfile(await apiRequest<UserProfileResponse>('/users/me'))
}

type OnboardingInput = {
  agreements: { ageOver14: boolean; termsOfService: boolean; privacyPolicy: boolean }
  nickname: string
  profileId: ProfileId
}

/** 약관 동의·닉네임·책짹이를 저장하고 가입 완료 */
export async function completeOnboarding({ agreements, nickname, profileId }: OnboardingInput) {
  const response = await apiRequest<UserProfileResponse>('/users/me/onboarding', {
    method: 'POST',
    body: { agreements, nickname, profileImage: toProfileImage(profileId) },
  })
  return toUserProfile(response)
}

/** 바꿀 값만 보냄 (빈 요청은 서버에서 400) */
export async function updateMyProfile({
  nickname,
  profileId,
}: Partial<Pick<UserProfile, 'nickname' | 'profileId'>>) {
  const response = await apiRequest<UserProfileResponse>('/users/me', {
    method: 'PATCH',
    body: { nickname, profileImage: profileId && toProfileImage(profileId) },
  })
  return toUserProfile(response)
}

/** 알림 설정 조회 */
export async function getMySettings() {
  const { notification } = await apiRequest<{ notification: NotificationSettings }>(
    '/users/me/settings',
  )
  return { notification }
}

/** 바꿀 값만 보냄 (빈 요청은 서버에서 400) */
export function updateNotificationSettings(changes: Partial<NotificationSettings>) {
  return apiRequest<NotificationSettings>('/users/me/settings/notifications', {
    method: 'PATCH',
    body: changes,
  })
}
