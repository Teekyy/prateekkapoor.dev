import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { Project } from '../lib/projects'

export interface ProjectViewProps {
  isMatch: (project: Project) => boolean
  activeSlug: string | undefined
  onActivate: (slug: string) => void
}

// Filtered-out projects stay in place, locked behind a blur
export const lockClass = (isMatch: boolean) =>
  `transition-[filter,opacity] duration-200 motion-reduce:transition-none ${isMatch ? '' : 'blur-[4px] opacity-40 pointer-events-none select-none'}`

// Matching names in both views let the browser animate between them
export const flightStyle = (name: string) => ({ viewTransitionName: name, viewTransitionClass: 'project' }) as CSSProperties

interface ProjectSummaryProps {
  project: Project
  isActive: boolean
  onActivate: (slug: string) => void
  linkClassName?: string
}

export default function ProjectSummary({ project, isActive, onActivate, linkClassName = '' }: ProjectSummaryProps) {
  return (
    <>
      <h3 className="font-display font-medium text-[22px] tracking-tight">
        <Link
          to={`/projects/${project.slug}`}
          onFocus={() => onActivate(project.slug)}
          className={`block transition-colors hover:text-accent-pale ${isActive ? 'text-accent-pale' : 'text-heading'} ${linkClassName}`}
        >
          {project.title}
        </Link>
      </h3>
      <p className="mt-2 text-base leading-relaxed text-body">{project.summary}</p>
      <p className="mt-2 text-sm text-muted">{project.labels.join(', ')}</p>
    </>
  )
}
