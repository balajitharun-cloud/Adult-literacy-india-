import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { categoryIcon } from '../components/CourseCard'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { Course, Enrollment } from '../lib/types'

export default function CourseDetail() {
  const { slug } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [course, setCourse] = useState<Course | null>(null)
  const [enrolled, setEnrolled] = useState(false)
  const [openModules, setOpenModules] = useState<number[]>([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!slug) return
    api<Course>(`/courses/${slug}`)
      .then((data) => {
        setCourse(data)
        setOpenModules(data.modules.map((m) => m.id))
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load course'))
    if (user) {
      api<Enrollment[]>('/me/enrollments')
        .then((items) => setEnrolled(items.some((e) => e.slug === slug)))
        .catch(() => setEnrolled(false))
    }
  }, [slug, user])

  const enroll = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/courses/${slug}` } })
      return
    }
    setBusy(true)
    setError('')
    try {
      await api(`/courses/${slug}/enroll`, { method: 'POST' })
      setEnrolled(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Enrollment failed')
    } finally {
      setBusy(false)
    }
  }

  if (error && !course) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
      </div>
    )
  }
  if (!course) {
    return (
      <div className="container page">
        <p className="muted">Loading course…</p>
      </div>
    )
  }

  const firstLesson = course.modules.flatMap((m) => m.lessons)[0]
  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0)

  return (
    <div className="container page">
      <div className="course-hero">
        <div className="course-hero-icon">{categoryIcon(course.category)}</div>
        <div>
          <span className="chip">{course.category}</span>
          <h1>{course.title}</h1>
          <p className="muted">{course.description}</p>
          <div className="course-card-meta">
            <span>{totalLessons} lessons</span>
            <span className={`difficulty difficulty-${(course.difficulty || '').toLowerCase()}`}>
              {course.difficulty}
            </span>
          </div>
          <div className="hero-actions">
            {enrolled && firstLesson ? (
              <Link to={`/learn/${firstLesson.id}`} className="btn btn-primary">
                Continue learning
              </Link>
            ) : (
              <button className="btn btn-primary" onClick={enroll} disabled={busy}>
                {busy ? 'Enrolling…' : user ? 'Enroll for free' : 'Log in to enroll'}
              </button>
            )}
            {enrolled && <Link to="/dashboard" className="btn btn-outline">
              Go to dashboard
            </Link>}
          </div>
          {error && <div className="alert alert-error">{error}</div>}
        </div>
      </div>

      <h2 className="section-title">Course content</h2>
      <div className="module-list">
        {course.modules.map((module, index) => {
          const open = openModules.includes(module.id)
          return (
            <div key={module.id} className="module-card">
              <button
                className="module-head"
                onClick={() =>
                  setOpenModules((prev) => (open ? prev.filter((id) => id !== module.id) : [...prev, module.id]))
                }
              >
                <span>
                  Module {index + 1}: {module.title}
                </span>
                <span className="muted">{module.lessons.length} lessons {open ? '−' : '+'}</span>
              </button>
              {open && (
                <ul className="lesson-list">
                  {module.lessons.map((lesson) => (
                    <li key={lesson.id}>
                      {enrolled ? (
                        <Link to={`/learn/${lesson.id}`}>
                          <span>{lesson.title}</span>
                          <span className="muted">
                            {lesson.durationMinutes} min {lesson.hasQuiz && '· quiz'}
                          </span>
                        </Link>
                      ) : (
                        <span className="lesson-locked">
                          <span>{lesson.title}</span>
                          <span className="muted">
                            {lesson.durationMinutes} min {lesson.hasQuiz && '· quiz'} · enroll to unlock
                          </span>
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
