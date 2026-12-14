import { Fragment, useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { projects } from '../lib/projects'
import ProjectNode from './ProjectNode'
import ProjectSummary, { flightStyle, lockClass, type ProjectViewProps } from './ProjectSummary'

const PROJECT_TRACK = '280px'
const GAP_TRACK = '64px'

// A gap marker stands in for skipped years
const hasGapBefore = (index: number) => index > 0 && projects[index].year - projects[index - 1].year > 1

export default function ProjectTimeline({ isMatch, activeSlug, onActivate }: ProjectViewProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  // Start at the most recent end
  useLayoutEffect(() => {
    const scroller = scrollRef.current
    if (scroller) scroller.scrollLeft = scroller.scrollWidth
  }, [])

  const tracks: string[] = []
  const gapColumns: number[] = []
  const projectColumns = projects.map((_, index) => {
    if (hasGapBefore(index)) {
      tracks.push(GAP_TRACK)
      gapColumns.push(tracks.length + 1)
    }
    tracks.push(PROJECT_TRACK)
    return tracks.length + 1
  })

  return (
    <div
      ref={scrollRef}
      className="overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(90deg,transparent,#000_64px,#000_calc(100%-64px),transparent)]"
    >
      <div
        className="grid w-max min-w-full gap-x-10"
        style={{
          gridTemplateColumns: `minmax(24px,1fr) ${tracks.join(' ')} minmax(24px,1fr)`,
          gridTemplateRows: 'minmax(192px,auto) 44px minmax(192px,auto)',
        }}
      >
        <div
          aria-hidden="true"
          className="col-span-full row-start-2 h-px self-center bg-muted [mask-image:linear-gradient(90deg,transparent,#000_16%,#000_84%,transparent)]"
        />
        {gapColumns.map((column) => (
          <span
            key={column}
            aria-hidden="true"
            className="relative row-start-2 self-center justify-self-center bg-bg px-4 text-muted"
            style={{ gridColumn: column }}
          >
            ···
          </span>
        ))}
        {projects.map((project, index) => {
          const match = isMatch(project)
          const isActive = match && activeSlug === project.slug
          const isAbove = index % 2 === 1
          const gridColumn = projectColumns[index]
          const activate = () => onActivate(project.slug)

          return (
            <Fragment key={project.slug}>
              <div
                inert={!match}
                onMouseEnter={activate}
                className={`relative py-4 ${isAbove ? 'row-start-1 self-end' : 'row-start-3 self-start'} ${lockClass(match)}`}
                style={{ gridColumn, ...flightStyle(`project-${project.slug}`) }}
              >
                <ProjectSummary project={project} isActive={isActive} onActivate={onActivate} linkClassName="after:absolute after:inset-0" />
              </div>
              <span
                className={`py-1 font-mono text-sm text-muted ${isAbove ? 'row-start-3 self-start' : 'row-start-1 self-end'} ${lockClass(match)}`}
                style={{ gridColumn, ...flightStyle(`year-${project.slug}`) }}
              >
                {project.year}
              </span>
              <Link
                to={`/projects/${project.slug}`}
                inert={!match}
                tabIndex={-1}
                aria-hidden="true"
                onMouseEnter={activate}
                className="relative row-start-2 -ml-[17px] flex size-11 items-center justify-center"
                style={{ gridColumn }}
              >
                <ProjectNode isActive={isActive} isHollow={!match || project.planned} />
              </Link>
            </Fragment>
          )
        })}
      </div>
    </div>
  )
}
