import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { AdminCourseInput, AdminLessonInput, AdminModuleInput, AdminQuestionInput, CourseSummary } from '../lib/types'

const emptyQuestion = (): AdminQuestionInput => ({
  questionText: '',
  optionA: '',
  optionB: '',
  optionC: '',
  optionD: '',
  correctOption: 1,
})

const emptyLesson = (): AdminLessonInput => ({ title: '', content: '', durationMinutes: 10, quiz: null })

const emptyModule = (): AdminModuleInput => ({ title: '', lessons: [emptyLesson()] })

const emptyCourse = (): AdminCourseInput => ({
  title: '',
  description: '',
  category: 'Literacy Basics',
  difficulty: 'Beginner',
  modules: [emptyModule()],
})

export default function Admin() {
  const [courses, setCourses] = useState<CourseSummary[]>([])
  const [form, setForm] = useState<AdminCourseInput>(emptyCourse)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)

  const refreshCourses = () => {
    api<CourseSummary[]>('/admin/courses')
      .then(setCourses)
      .catch(() => setCourses([]))
  }

  useEffect(refreshCourses, [])

  const patchModule = (mi: number, patch: Partial<AdminModuleInput>) =>
    setForm((f) => ({ ...f, modules: f.modules.map((m, i) => (i === mi ? { ...m, ...patch } : m)) }))

  const patchLesson = (mi: number, li: number, patch: Partial<AdminLessonInput>) =>
    setForm((f) => ({
      ...f,
      modules: f.modules.map((m, i) =>
        i === mi ? { ...m, lessons: m.lessons.map((l, j) => (j === li ? { ...l, ...patch } : l)) } : m,
      ),
    }))

  const patchQuestion = (mi: number, li: number, qi: number, patch: Partial<AdminQuestionInput>) =>
    setForm((f) => ({
      ...f,
      modules: f.modules.map((m, i) =>
        i === mi
          ? {
              ...m,
              lessons: m.lessons.map((l, j) =>
                j === li && l.quiz
                  ? { ...l, quiz: { ...l.quiz, questions: l.quiz.questions.map((q, k) => (k === qi ? { ...q, ...patch } : q)) } }
                  : l,
              ),
            }
          : m,
      ),
    }))

  const toggleQuiz = (mi: number, li: number, enabled: boolean) => {
    const lesson = form.modules[mi].lessons[li]
    patchLesson(mi, li, {
      quiz: enabled ? { title: `${lesson.title} Quiz`, questions: [emptyQuestion()] } : null,
    })
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    const lessonsCount = form.modules.reduce((sum, m) => sum + m.lessons.length, 0)
    if (lessonsCount === 0) {
      setError('Add at least one lesson')
      return
    }
    setBusy(true)
    try {
      const created = await api<{ slug: string }>('/admin/courses', {
        method: 'POST',
        body: JSON.stringify(form),
      })
      setSuccess(`Course published successfully! View it at /courses/${created.slug}`)
      setForm(emptyCourse())
      refreshCourses()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create course')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container page">
      <div className="page-head">
        <h1>Admin · Course builder</h1>
        <p className="muted">Create courses with modules, lessons and quizzes.</p>
      </div>

      <h2 className="section-title">Existing courses</h2>
      <div className="course-grid">
        {courses.map((course) => (
          <Link key={course.id} to={`/courses/${course.slug}`} className="course-card course-card-simple">
            <div className="course-card-body">
              <span className="chip">{course.category}</span>
              <h3>{course.title}</h3>
              <div className="course-card-meta">
                <span>{course.lessonCount} lessons</span>
                <span>{course.difficulty}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <h2 className="section-title">Create a new course</h2>
      <form className="admin-form" onSubmit={submit}>
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-row">
          <label className="field">
            <span>Course title</span>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              placeholder="e.g. Spoken English Basics"
            />
          </label>
          <label className="field">
            <span>Category</span>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              <option>Literacy Basics</option>
              <option>Numeracy</option>
              <option>Digital Skills</option>
              <option>Spoken English</option>
              <option>Life Skills</option>
            </select>
          </label>
          <label className="field">
            <span>Difficulty</span>
            <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
              <option>Beginner</option>
              <option>Intermediate</option>
              <option>Advanced</option>
            </select>
          </label>
        </div>
        <label className="field">
          <span>Description</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            rows={3}
            placeholder="What will learners achieve?"
          />
        </label>

        {form.modules.map((module, mi) => (
          <div key={mi} className="admin-module">
            <div className="admin-module-head">
              <h3>Module {mi + 1}</h3>
              {form.modules.length > 1 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setForm({ ...form, modules: form.modules.filter((_, i) => i !== mi) })}
                >
                  Remove module
                </button>
              )}
            </div>
            <label className="field">
              <span>Module title</span>
              <input
                value={module.title}
                onChange={(e) => patchModule(mi, { title: e.target.value })}
                required
                placeholder="e.g. Getting Started"
              />
            </label>

            {module.lessons.map((lesson, li) => (
              <div key={li} className="admin-lesson">
                <div className="admin-module-head">
                  <h4>Lesson {li + 1}</h4>
                  {module.lessons.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => patchModule(mi, { lessons: module.lessons.filter((_, j) => j !== li) })}
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="form-row">
                  <label className="field">
                    <span>Lesson title</span>
                    <input
                      value={lesson.title}
                      onChange={(e) => patchLesson(mi, li, { title: e.target.value })}
                      required
                    />
                  </label>
                  <label className="field field-sm">
                    <span>Duration (min)</span>
                    <input
                      type="number"
                      min={1}
                      value={lesson.durationMinutes}
                      onChange={(e) => patchLesson(mi, li, { durationMinutes: Number(e.target.value) })}
                    />
                  </label>
                </div>
                <label className="field">
                  <span>Lesson content</span>
                  <textarea
                    value={lesson.content}
                    onChange={(e) => patchLesson(mi, li, { content: e.target.value })}
                    required
                    rows={4}
                    placeholder="Write the lesson text. Separate paragraphs with a blank line."
                  />
                </label>
                <label className="checkbox-field">
                  <input
                    type="checkbox"
                    checked={lesson.quiz !== null}
                    onChange={(e) => toggleQuiz(mi, li, e.target.checked)}
                  />
                  <span>Add a quiz to this lesson</span>
                </label>

                {lesson.quiz && (
                  <div className="admin-quiz">
                    <label className="field">
                      <span>Quiz title</span>
                      <input
                        value={lesson.quiz.title}
                        onChange={(e) =>
                          patchLesson(mi, li, { quiz: { ...lesson.quiz!, title: e.target.value } })
                        }
                        required
                      />
                    </label>
                    {lesson.quiz.questions.map((question, qi) => (
                      <div key={qi} className="admin-question">
                        <div className="admin-module-head">
                          <h4>Question {qi + 1}</h4>
                          {lesson.quiz!.questions.length > 1 && (
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() =>
                                patchLesson(mi, li, {
                                  quiz: {
                                    ...lesson.quiz!,
                                    questions: lesson.quiz!.questions.filter((_, k) => k !== qi),
                                  },
                                })
                              }
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <label className="field">
                          <span>Question text</span>
                          <input
                            value={question.questionText}
                            onChange={(e) => patchQuestion(mi, li, qi, { questionText: e.target.value })}
                            required
                          />
                        </label>
                        <div className="form-row form-row-2">
                          {(['optionA', 'optionB', 'optionC', 'optionD'] as const).map((key, oi) => (
                            <label key={key} className="field">
                              <span>Option {String.fromCharCode(65 + oi)}</span>
                              <input
                                value={question[key]}
                                onChange={(e) => patchQuestion(mi, li, qi, { [key]: e.target.value })}
                                required
                              />
                            </label>
                          ))}
                        </div>
                        <label className="field field-sm">
                          <span>Correct option</span>
                          <select
                            value={question.correctOption}
                            onChange={(e) => patchQuestion(mi, li, qi, { correctOption: Number(e.target.value) })}
                          >
                            <option value={1}>A</option>
                            <option value={2}>B</option>
                            <option value={3}>C</option>
                            <option value={4}>D</option>
                          </select>
                        </label>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        patchLesson(mi, li, {
                          quiz: { ...lesson.quiz!, questions: [...lesson.quiz!.questions, emptyQuestion()] },
                        })
                      }
                    >
                      + Add question
                    </button>
                  </div>
                )}
              </div>
            ))}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => patchModule(mi, { lessons: [...module.lessons, emptyLesson()] })}
            >
              + Add lesson
            </button>
          </div>
        ))}

        <div className="hero-actions">
          <button
            type="button"
            className="btn btn-outline"
            onClick={() => setForm({ ...form, modules: [...form.modules, emptyModule()] })}
          >
            + Add module
          </button>
          <button className="btn btn-primary btn-lg" disabled={busy}>
            {busy ? 'Publishing…' : 'Publish course'}
          </button>
        </div>
      </form>
    </div>
  )
}
