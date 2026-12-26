import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ProgressRing from '../components/ProgressRing'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { ProgressStats } from '../lib/types'

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState<ProgressStats | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api<ProgressStats>('/me/progress')
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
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
        <p className="muted">Loading your dashboard…</p>
      </div>
    )
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Namaste, {user?.name.split(' ')[0]} 🙏</h1>
        <p className="muted">Here is your learning journey at a glance.</p>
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

      <h2 className="section-title">My courses</h2>
      {stats.courses.length === 0 ? (
        <div className="empty-state">
          <p>You have not enrolled in any course yet.</p>
          <Link to="/courses" className="btn btn-primary">
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="enrollment-grid">
          {stats.courses.map((course) => (
            <div key={course.courseId} className="enrollment-card">
              <ProgressRing percent={course.progressPercent} />
              <div className="enrollment-info">
                <span className="chip">{course.category}</span>
                <h3>{course.courseTitle}</h3>
                <p className="muted">
                  {course.completedLessons} of {course.totalLessons} lessons completed
                </p>
                <div className="hero-actions">
                  <Link to={`/courses/${course.slug}`} className="btn btn-primary btn-sm">
                    {course.progressPercent === 100 ? 'Review course' : 'Continue learning'}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="hero-actions page-actions">
        <Link to="/courses" className="btn btn-outline">
          Find a new course
        </Link>
        <Link to="/progress" className="btn btn-ghost">
          View detailed progress →
        </Link>
      </div>
    </div>
  )
}
