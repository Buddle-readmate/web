import type { Story } from '@/types/room'

type StoryTextProps = {
  story: Story
  className: string
}

/** 이야기 내용: 책 속 문장(인용구) + 쪽 번호와 질문 */
function StoryText({ story, className }: StoryTextProps) {
  return (
    <div className="flex flex-col gap-2 break-keep [overflow-wrap:anywhere]">
      <blockquote className="border-l-2 border-border-green pl-3 text-m-body-m whitespace-pre-line text-text-secondary lg:text-w-body-m">
        {story.quote}
      </blockquote>
      <p className={`whitespace-pre-line ${className}`}>
        <span className="font-semibold text-text-green">P. {story.page}</span> 에서 {story.question}
      </p>
    </div>
  )
}

export default StoryText
