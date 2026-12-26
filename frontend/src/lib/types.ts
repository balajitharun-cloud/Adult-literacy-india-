export interface User {
  id: number
  name: string
  email: string
  role: 'LEARNER' | 'ADMIN'
}

export interface AuthResponse {
  token: string
  user: User
}

export interface CourseSummary {
  id: number
  title: string
  slug: string
  description: string
  category: string
  difficulty: string
  lessonCount: number
}

export interface Lesson {
  id: number
  title: string
  content: string
  durationMinutes: number
  position: number
  hasQuiz: boolean
  courseSlug: string
}

export interface CourseModule {
  id: number
  title: string
  position: number
  lessons: Lesson[]
}

export interface Course {
  id: number
  title: string
  slug: string
  description: string
  category: string
  difficulty: string
  modules: CourseModule[]
}

export interface Enrollment {
  courseId: number
  courseTitle: string
  slug: string
  category: string
  totalLessons: number
  completedLessons: number
  progressPercent: number
}

export interface LessonComplete {
  completed: boolean
  completedLessons: number
  totalLessons: number
  progressPercent: number
}

export interface QuizQuestion {
  id: number
  questionText: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
}

export interface Quiz {
  id: number
  title: string
  questions: QuizQuestion[]
}

export interface QuizResult {
  score: number
  total: number
  percent: number
  passed: boolean
}

export interface ProgressStats {
  enrollments: number
  lessonsCompleted: number
  averageQuizScore: number
  courses: Enrollment[]
}

export interface AdminQuestionInput {
  questionText: string
  optionA: string
  optionB: string
  optionC: string
  optionD: string
  correctOption: number
}

export interface AdminLessonInput {
  title: string
  content: string
  durationMinutes: number
  quiz: { title: string; questions: AdminQuestionInput[] } | null
}

export interface AdminModuleInput {
  title: string
  lessons: AdminLessonInput[]
}

export interface AdminCourseInput {
  title: string
  description: string
  category: string
  difficulty: string
  modules: AdminModuleInput[]
}
