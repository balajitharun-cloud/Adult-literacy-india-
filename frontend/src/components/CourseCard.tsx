import { Link } from 'react-router-dom'
import type { CourseSummary } from '../lib/types'

const CATEGORY_ICONS: Record<string, string> = {
  'Literacy Basics': '📖',
  Numeracy: '🔢',
  'Digital Skills': '💻',
}

export const categoryIcon = (category: string) => CATEGORY_ICONS[category] || '📚'

export default function CourseCard({ course }: { course: CourseSummary }) {
  return (
    <Link to={`/courses/${course.slug}`} className="course-card">
      <div className="course-card-icon">{categoryIcon(course.category)}</div>
      <div className="course-card-body">
        <span className="chip">{course.category}</span>
        <h3>{course.title}</h3>
        <p>{course.description}</p>
        <div className="course-card-meta">
          <span>{course.lessonCount} lessons</span>
          <span className={`difficulty difficulty-${(course.difficulty || '').toLowerCase()}`}>
            {course.difficulty}
          </span>
        </div>
      </div>
    </Link>
  )
}
