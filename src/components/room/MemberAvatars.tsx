import type { MemberProfile } from '@/types/room'

type MemberAvatarsProps = {
  /** 앞에 보여줄 멤버 */
  members: MemberProfile[]
  /** 전체 인원수 (못 보여준 사람은 +N) */
  total: number
}

/** 생각을 남긴 멤버 (겹친 프로필 2개 + "+N") */
function MemberAvatars({ members, total }: MemberAvatarsProps) {
  const rest = total - members.length

  return (
    <ul className="flex shrink-0">
      {members.map((member) => (
        <li key={member.id} className="-mr-1 size-7 lg:size-6">
          {member.avatarUrl ? (
            <img
              src={member.avatarUrl}
              alt=""
              className="size-full rounded-full border-[1.5px] border-surface-white"
            />
          ) : (
            <span className="block size-full rounded-full border-[1.5px] border-surface-white bg-surface-gray" />
          )}
        </li>
      ))}
      {rest > 0 && (
        <li className="flex size-7 items-center justify-center rounded-full border-[1.5px] border-surface-white bg-surface-gray text-m-caption text-text-weak lg:size-6 lg:text-[10.3px] lg:leading-[13.7px]">
          +{rest}
        </li>
      )}
    </ul>
  )
}

export default MemberAvatars
