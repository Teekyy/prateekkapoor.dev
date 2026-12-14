const CURRENTLY_TEXT =
  'pursuing MS CS at gatech, concentrating in AI/ML. reading Hyperion.'

export default function CurrentlyLine() {
  return (
    <div className="font-body text-[13px] md:text-xs 2xl:text-sm 3xl:text-base text-muted tracking-wide mb-9 leading-relaxed">
      {CURRENTLY_TEXT}
    </div>
  )
}
