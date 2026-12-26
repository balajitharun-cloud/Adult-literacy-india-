import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Course, Lesson, LessonComplete } from '../lib/types'

export default function Learn() {
  const { lessonId } = useParams()
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [course, setCourse] = useState<Course | null>(null)
  const [complete, setComplete] = useState<LessonComplete | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    setLesson(null)
    setComplete(null)
    setError('')
    api<Lesson>(`/lessons/${lessonId}`)
      .then((data) => {
        setLesson(data)
        return api<Course>(`/courses/${data.courseSlug}`)
      })
      .then(setCourse)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load lesson'))
  }, [lessonId])

  const markComplete = async () => {
    setBusy(true)
    setError('')
    try {
      const result = await api<LessonComplete>(`/lessons/${lessonId}/complete`, { method: 'POST' })
      setComplete(result)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update progress')
    } finally {
      setBusy(false)
    }
  }

  if (error && !lesson) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
        <Link to="/dashboard" className="btn btn-outline">
          Back to dashboard
        </Link>
      </div>
    )
  }
  if (!lesson) {
    return (
      <div className="container page">
        <p className="muted">Loading lesson…</p>
      </div>
    )
  }

  const flatLessons = course?.modules.flatMap((m) => m.lessons) || []
  const index = flatLessons.findIndex((l) => l.id === lesson.id)
  const prev = index > 0 ? flatLessons[index - 1] : null
  const next = index >= 0 && index < flatLessons.length - 1 ? flatLessons[index + 1] : null

  return (
    <div className="container page page-narrow">
      <div className="lesson-head">
        <Link to={`/courses/${lesson.courseSlug}`} className="muted back-link">
          ← Back to course
        </Link>
        <h1>{lesson.title}</h1>
        <p className="muted">⏱ {lesson.durationMinutes} min read</p>
      </div>

      {complete && (
        <div className="alert alert-success">
          Lesson complete! Course progress: {complete.progressPercent}% ({complete.completedLessons}/
          {complete.totalLessons} lessons).
        </div>
      )}
      {error && <div className="alert alert-error">{error}</div>}

      <article className="lesson-content">
        {lesson.content.split('\n\n').map((paragraph, i) => (
          <p key={i}>{paragraph}</p>
        ))}
      </article>

      <div className="lesson-actions">
        <button className="btn btn-primary" onClick={markComplete} disabled={busy || complete?.completed}>
          {complete?.completed ? '✓ Completed' : busy ? 'Saving…' : 'Mark as complete'}
        </button>
        {lesson.hasQuiz && (
          <Link to={`/quiz/${lesson.id}`} className="btn btn-outline">
            Take the quiz →
          </Link>
        )}
      </div>

      <div className="lesson-nav">
        {prev ? (
          <Link to={`/learn/${prev.id}`} className="btn btn-ghost">
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/learn/${next.id}`} className="btn btn-ghost">
            {next.title} →
          </Link>
        )}
      </div>
    </div>
  )
}
