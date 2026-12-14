import { useEffect } from 'react'
import Markdown from 'react-markdown'
import { Link, Navigate, useParams } from 'react-router'
import { projects } from '../lib/projects'

export default function ProjectPage() {
  const { slug } = useParams()
  const project = projects.find((candidate) => candidate.slug === slug)

  useEffect(() => {
    if (!project) return
    document.title = `${project.title}, prateek kapoor`
    return () => {
      document.title = 'prateek kapoor'
    }
  }, [project])

  if (!project) return <Navigate to="/" replace />

  return (
    <main className="relative z-20 px-6 py-16 md:px-16">
      <article className="max-w-[640px]">
        <Link to="/#projects" className="inline-flex min-h-11 items-center font-mono text-sm text-muted transition-colors hover:text-accent-pale">
          back to projects
        </Link>
        <h1 className="mt-8 font-display font-medium text-4xl tracking-tight text-heading">{project.title}</h1>
        <p className="mt-4 text-sm text-muted">
          {project.year}
          {project.planned && ', planned'}
        </p>
        <p className="mt-1 text-sm text-muted">{project.labels.join(', ')}</p>
        <div className="markdown mt-8">
          <Markdown>{project.body}</Markdown>
        </div>
      </article>
    </main>
  )
}
