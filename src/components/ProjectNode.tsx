interface ProjectNodeProps {
  isActive: boolean
  isHollow: boolean
}

export default function ProjectNode({ isActive, isHollow }: ProjectNodeProps) {
  const size = isActive ? 'size-4' : 'size-2.5'
  const border = isActive ? 'border-accent' : 'border-muted'
  const fill = isHollow ? 'bg-bg' : isActive ? 'bg-accent' : 'bg-muted'

  return (
    <span className={`block rounded-full border transition-all duration-200 motion-reduce:transition-none ${size} ${border} ${fill}`} />
  )
}
