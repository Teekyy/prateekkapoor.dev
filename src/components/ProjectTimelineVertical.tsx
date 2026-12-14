import { Fragment } from 'react'
import { projects } from '../lib/projects'
import ProjectNode from './ProjectNode'
import ProjectSummary, { lockClass, type ProjectViewProps } from './ProjectSummary'

const newestFirst = [...projects].reverse()

export default function ProjectTimelineVertical({ isMatch, activeSlug, onActivate }: ProjectViewProps) {
  return (
    <div className="relative flex flex-col gap-10 px-6 pt-8 pb-20">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-8 w-px bg-muted [mask-image:linear-gradient(transparent,#000_32px,#000_calc(100%-80px),transparent)]"
      />
      {newestFirst.map((project, index) => {
        const match = isMatch(project)
        const isActive = match && activeSlug === project.slug
        const hasGapBefore = index > 0 && newestFirst[index - 1].year - project.year > 1

        return (
          <Fragment key={project.slug}>
            {hasGapBefore && (
              <span aria-hidden="true" className="relative w-4 bg-bg py-2 text-center leading-2 text-muted">
                ·<br />·<br />·
              </span>
            )}
            <div inert={!match} onClick={() => onActivate(project.slug)} className={`relative pl-10 ${lockClass(match)}`}>
              <span aria-hidden="true" className="absolute top-2 left-0 flex size-4 items-center justify-center">
                <ProjectNode isActive={isActive} isHollow={!match || project.planned} />
              </span>
              <ProjectSummary project={project} isActive={isActive} onActivate={onActivate} linkClassName="-my-2 py-2" />
              <p className="mt-2 font-mono text-sm text-muted">{project.year}</p>
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
