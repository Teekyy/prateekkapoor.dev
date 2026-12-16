import { Fragment, useLayoutEffect, useRef, useState } from 'react'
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

  const [edges, setEdges] = useState({ older: false, newer: false })

  useLayoutEffect(() => {
    const scroller = scrollRef.current!
    let initialized = false
    const update = () => {
      if (!initialized && scroller.clientWidth) {
        scroller.scrollLeft = scroller.scrollWidth
        initialized = true
      }
      const older = scroller.scrollLeft > 1
      const newer = scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft > 1
      setEdges(prev => prev.older === older && prev.newer === newer ? prev : { older, newer })
    }
    const observer = new ResizeObserver(update)
    observer.observe(scroller)
    scroller.addEventListener('scroll', update)
    update()
    return () => {
      observer.disconnect()
      scroller.removeEventListener('scroll', update)
    }
  }, [])

  const move = (direction: number) => {
    const scroller = scrollRef.current!
    const track = scroller.firstElementChild!
    const gap = parseFloat(getComputedStyle(track).columnGap)
    const step = parseFloat(PROJECT_TRACK) + gap
    const remaining = direction < 0 ? scroller.scrollLeft : scroller.scrollWidth - scroller.clientWidth - scroller.scrollLeft
    // Skip a final sliver of a track that would otherwise need a second click.
    scroller.scrollBy({
      left: direction * (remaining < step + gap ? remaining : step),
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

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
    <div className="relative">
      <div
        ref={scrollRef}
        className="overflow-x-auto py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{
          maskImage: `linear-gradient(90deg, transparent ${edges.older ? 34 : 0}px, black 64px,
            black calc(100% - 64px), transparent calc(100% - ${edges.newer ? 34 : 0}px))`,
        }}
      >
        <div
          className="grid w-max min-w-full gap-x-10"
          style={{
            gridTemplateColumns: `minmax(24px,1fr) ${tracks.join(' ')} minmax(24px,1fr)`,
            gridTemplateRows: 'minmax(192px,1fr) 44px minmax(192px,1fr)',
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
      {(['older', 'newer'] as const).map((edge) => (
        <button
          key={edge}
          type="button"
          aria-label={edge + ' projects'}
          hidden={!edges[edge]}
          onClick={() => move(edge === 'older' ? -1 : 1)}
          className={`absolute top-1/2 h-11 w-14 -translate-y-1/2 cursor-pointer text-body transition-colors hover:text-accent-pale focus-visible:-outline-offset-2 ${edge === 'older' ? 'left-0 rotate-180' : 'right-0'}`}
        >
          <svg aria-hidden="true" width="56" height="44" fill="none">
            <defs>
              <linearGradient id={edge + '-fade'} gradientUnits="userSpaceOnUse" x2="26">
                <stop stopColor="currentColor" stopOpacity="0" />
                <stop offset="1" stopColor="currentColor" />
              </linearGradient>
            </defs>
            <path d="M0 22H26" stroke={`url(#${edge}-fade)`} />
            <path d="M26 15.5 38 22 26 28.5Z" fill="var(--color-bg)" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
          </svg>
        </button>
      ))}
    </div>
  )
}
