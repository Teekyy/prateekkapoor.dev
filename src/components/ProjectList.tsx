import { projects } from '../lib/projects'
import ProjectSummary, { flightStyle, lockClass, type ProjectViewProps } from './ProjectSummary'

const newestFirst = [...projects].reverse()

export default function ProjectList({ isMatch, activeSlug, onActivate }: ProjectViewProps) {
  return (
    <ul className="flex max-w-[640px] flex-col gap-10 px-16 py-8">
      {newestFirst.map((project) => {
        const match = isMatch(project)

        return (
          <li
            key={project.slug}
            inert={!match}
            onMouseEnter={() => onActivate(project.slug)}
            className={`flex gap-8 ${lockClass(match)}`}
          >
            <span className="w-12 shrink-0 pt-1.5 font-mono text-sm text-muted" style={flightStyle(`year-${project.slug}`)}>{project.year}</span>
            <div className="relative flex-1" style={flightStyle(`project-${project.slug}`)}>
              <ProjectSummary
                project={project}
                isActive={match && activeSlug === project.slug}
                onActivate={onActivate}
                linkClassName="after:absolute after:inset-0"
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
