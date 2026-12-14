interface NameHeadingProps {
  name: string
  title: string
  tag: string
}

export default function NameHeading({ name, title, tag }: NameHeadingProps) {
  return (
    <div className="mb-8">
      <h1 className="font-display font-bold text-4xl md:text-5xl 2xl:text-6xl 3xl:text-7xl tracking-tight text-heading">
        {name}
      </h1>
      <div className="mt-3 font-display font-medium text-lg md:text-xl 2xl:text-2xl 3xl:text-[28px] tracking-tight text-body">
        {title}, <span className="text-accent">{tag}</span>
      </div>
    </div>
  )
}
