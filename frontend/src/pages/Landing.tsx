import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import CourseCard from '../components/CourseCard'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import type { CourseSummary } from '../lib/types'

export default function Landing() {
  const { user } = useAuth()
  const [courses, setCourses] = useState<CourseSummary[]>([])

  useEffect(() => {
    api<CourseSummary[]>('/courses').then(setCourses).catch(() => setCourses([]))
  }, [])

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <span className="hero-eyebrow">शिक्षा हर किसी का अधिकार</span>
            <h1>Learning to read changes everything.</h1>
            <p>
              Free, friendly courses in reading, everyday mathematics and digital skills — built for adults who
              want to learn at their own pace, in their own language of motivation.
            </p>
            <div className="hero-actions">
              <Link to={user ? '/dashboard' : '/register'} className="btn btn-primary btn-lg">
                {user ? 'Continue learning' : 'Start learning free'}
              </Link>
              <Link to="/courses" className="btn btn-outline btn-lg">
                Browse courses
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <strong>{courses.length || '—'}</strong>
                <span>courses</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>free</span>
              </div>
              <div>
                <strong>Self-paced</strong>
                <span>learning</span>
              </div>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-card hero-card-1">📖 Reading</div>
            <div className="hero-card hero-card-2">🔢 Numeracy</div>
            <div className="hero-card hero-card-3">💻 Digital skills</div>
            <div className="hero-letter">अ</div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Why Adult Literacy India?</h2>
          <p>Designed around the real needs of adult learners.</p>
        </div>
        <div className="feature-grid">
          <div className="feature-card">
            <span className="feature-icon">🌱</span>
            <h3>Beginner friendly</h3>
            <p>No prior schooling needed. Start from the alphabet and grow at your own speed.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">🎯</span>
            <h3>Practical skills</h3>
            <p>Every lesson targets something you use daily: reading signs, counting money, staying safe online.</p>
          </div>
          <div className="feature-card">
            <span className="feature-icon">📈</span>
            <h3>Track your progress</h3>
            <p>Quizzes and progress rings keep you motivated as each lesson gets completed.</p>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Popular courses</h2>
          <p>Jump into a course and learn your first lesson today.</p>
        </div>
        <div className="course-grid">
          {courses.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
          {courses.length === 0 && <p className="muted">Courses are being prepared. Please check back soon.</p>}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-inner">
          <h2>It is never too late to learn.</h2>
          <p>Create your free account and take your first step today.</p>
          <Link to={user ? '/courses' : '/register'} className="btn btn-light btn-lg">
            {user ? 'Explore courses' : 'Create free account'}
          </Link>
        </div>
      </section>

      <footer className="footer">
        <div className="container footer-inner">
          <span>Adult Literacy India</span>
          <span className="muted">Learning for every adult, everywhere.</span>
        </div>
      </footer>
    </div>
  )
}
