import { useEffect, useMemo, useState } from 'react'
import CourseCard from '../components/CourseCard'
import { api } from '../lib/api'
import type { CourseSummary } from '../lib/types'

export default function Courses() {
  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [error, setError] = useState('')

  useEffect(() => {
    api<CourseSummary[]>('/courses')
      .then(setCourses)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load courses'))
  }, [])

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(courses.map((c) => c.category)).values())],
    [courses],
  )

  const filtered = courses.filter((course) => {
    const matchesCategory = category === 'All' || course.category === category
    const term = search.trim().toLowerCase()
    const matchesSearch =
      !term ||
      course.title.toLowerCase().includes(term) ||
      course.description.toLowerCase().includes(term)
    return matchesCategory && matchesSearch
  })

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Course catalog</h1>
        <p className="muted">Pick a course and start learning today. All courses are free.</p>
      </div>
      <div className="catalog-toolbar">
        <input
          className="search-input"
          placeholder="Search courses…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="chip-row">
          {categories.map((c) => (
            <button
              key={c}
              className={`chip chip-button ${category === c ? 'chip-active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="course-grid">
        {filtered.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
      {!error && filtered.length === 0 && <p className="empty-state">No courses match your search.</p>}
    </div>
  )
}
