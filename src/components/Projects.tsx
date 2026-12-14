import { useState } from 'react'
import { labels, projects, type Project } from '../lib/projects'
import ProjectList from './ProjectList'
import ProjectTimeline from './ProjectTimeline'
import ProjectTimelineVertical from './ProjectTimelineVertical'

const ALL = 'all'
const VIEWS = ['timeline', 'list'] as const

const toggleClass = (isSelected: boolean, selectedColor: string) =>
  `min-h-11 cursor-pointer px-2.5 font-mono text-sm transition-colors hover:text-accent-pale ${isSelected ? selectedColor : 'text-muted'}`

export default function Projects() {
  const [filter, setFilter] = useState(ALL)
  const [view, setView] = useState<(typeof VIEWS)[number]>('timeline')
  const [activeSlug, setActiveSlug] = useState(() => projects.findLast((project) => !project.planned)?.slug)

  const viewProps = {
    isMatch: (project: Project) => filter === ALL || project.labels.includes(filter),
    activeSlug,
    onActivate: setActiveSlug,
  }

  return (
    <section id="projects" className="relative z-20 py-16">
      <div className="px-6 md:px-16">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-medium text-4xl tracking-tight text-heading">projects</h2>
          <div className="hidden md:flex">
            {VIEWS.map((option) => (
              <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)} className={toggleClass(view === option, 'text-heading')}>
                {option}
              </button>
            ))}
          </div>
        </div>
        <div className="-mx-2.5 mt-2 flex flex-wrap">
          {[ALL, ...labels].map((label) => (
            <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)} className={toggleClass(filter === label, 'text-accent-pale')}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="md:hidden">
        <ProjectTimelineVertical {...viewProps} />
      </div>
      <div className="mt-8 hidden md:block">
        {view === 'timeline' ? <ProjectTimeline {...viewProps} /> : <ProjectList {...viewProps} />}
      </div>
    </section>
  )
}
