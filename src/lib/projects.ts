import { parse } from 'yaml'

export interface Project {
  slug: string
  title: string
  year: number
  date: string
  summary: string
  labels: string[]
  planned: boolean
  body: string
}

const files = import.meta.glob<string>('../content/projects/[^_]*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})

function toProject(path: string, raw: string): Project {
  const [, frontmatter, body] = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/) ?? []
  const data = parse(frontmatter ?? '') ?? {}
  const date = String(data.date ?? '')
  if (!data.title || !data.summary || !/^\d{4}-\d{2}/.test(date)) {
    throw new Error('needs a title, a summary and a date like 2027-01')
  }
  return {
    slug: path.split('/').pop()!.replace('.md', ''),
    title: data.title,
    year: Number(date.slice(0, 4)),
    date,
    summary: data.summary,
    labels: data.labels ?? [],
    planned: data.status === 'planned',
    body,
  }
}

// Oldest first; a broken file is skipped so it can't blank the site
export const projects: Project[] = Object.entries(files)
  .flatMap(([path, raw]) => {
    try {
      return [toProject(path, raw)]
    } catch (error) {
      console.error(`skipped ${path}:`, error)
      return []
    }
  })
  .sort((a, b) => a.date.localeCompare(b.date))

export const labels = [...new Set(projects.flatMap((project) => project.labels))]
