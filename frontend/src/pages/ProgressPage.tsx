import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressRing from '../components/ProgressRing'
import { api } from '../lib/api'
import type { ProgressStats } from '../lib/types'

export default function ProgressPage() {
  const [stats, setStats] = useState<ProgressStats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<ProgressStats>('/me/progress')
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load progress'))
  }, [])

  if (error) {
    return (
      <div className="container page">
        <div className="alert alert-error">{error}</div>
      </div>
    )
  }
  if (!stats) {
    return (
      <div className="container page">
        <p className="muted">Loading your progress…</p>
      </div>
    )
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>My progress</h1>
        <p className="muted">Every lesson you finish is a step forward. Keep going! 🌟</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-value">{stats.enrollments}</span>
          <span className="stat-label">Enrolled courses</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.lessonsCompleted}</span>
          <span className="stat-label">Lessons completed</span>
        </div>
        <div className="stat-card">
          <span className="stat-value">{stats.averageQuizScore}%</span>
          <span className="stat-label">Average quiz score</span>
        </div>
      </div>

      <h2 className="section-title">Course breakdown</h2>
      {stats.courses.length === 0 ? (
        <div className="empty-state">
          <p>No courses yet. Enroll in a course to start tracking your progress.</p>
          <Link to="/courses" className="btn btn-primary">
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="progress-list">
          {stats.courses.map((course) => (
            <div key={course.courseId} className="progress-row">
              <ProgressRing percent={course.progressPercent} size={56} />
              <div className="progress-row-info">
                <Link to={`/courses/${course.slug}`}>
                  <strong>{course.courseTitle}</strong>
                </Link>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${course.progressPercent}%` }} />
                </div>
                <span className="muted">
                  {course.completedLessons}/{course.totalLessons} lessons · {course.progressPercent}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
