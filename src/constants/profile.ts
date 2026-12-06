// 닉네임·프로필 캐릭터 설정 (회원가입, 마이페이지 프로필 수정에서 같이 사용)
export const NICKNAME_MIN = 2
export const NICKNAME_MAX = 10

// TODO: 책짹이 캐릭터 이미지 나오면 각 항목에 이미지 연결
export const PROFILE_OPTIONS = [1, 2, 3, 4, 5, 6] as const

export type ProfileId = (typeof PROFILE_OPTIONS)[number]
