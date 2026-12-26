import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { Quiz, QuizResult } from '../lib/types'

const OPTION_KEYS = ['optionA', 'optionB', 'optionC', 'optionD'] as const

export default function QuizPage() {
  const { lessonId } = useParams()
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [result, setResult] = useState<QuizResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    api<Quiz>(`/lessons/${lessonId}/quiz`)
      .then(setQuiz)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load quiz'))
  }, [lessonId])

  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      const payload = {
        answers: Object.entries(answers).map(([questionId, selectedOption]) => ({
          questionId: Number(questionId),
          selectedOption,
        })),
      }
      const res = await api<QuizResult>(`/lessons/${lessonId}/quiz/submit`, {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      setResult(res)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit quiz')
    } finally {
      setBusy(false)
    }
  }

  if (error && !quiz) {
    return (
      <div className="container page page-narrow">
        <div className="alert alert-error">{error}</div>
        <Link to="/dashboard" className="btn btn-outline">
          Back to dashboard
        </Link>
      </div>
    )
  }
  if (!quiz) {
    return (
      <div className="container page">
        <p className="muted">Loading quiz…</p>
      </div>
    )
  }

  if (result) {
    return (
      <div className="container page page-narrow">
        <div className={`result-card ${result.passed ? 'result-pass' : 'result-retry'}`}>
          <span className="result-emoji">{result.passed ? '🎉' : '💪'}</span>
          <h1>{result.passed ? 'You passed!' : 'Keep practicing!'}</h1>
          <p>
            You scored <strong>{result.score}</strong> out of <strong>{result.total}</strong> ({result.percent}%).
          </p>
          <p className="muted">
            {result.passed
              ? 'This lesson has been marked as complete. Great work!'
              : 'You need 60% to pass. Review the lesson and try again — your best score is saved.'}
          </p>
          <div className="hero-actions">
            <Link to={`/learn/${lessonId}`} className="btn btn-primary">
              Back to lesson
            </Link>
            {!result.passed && (
              <button
                className="btn btn-outline"
                onClick={() => {
                  setResult(null)
                  setAnswers({})
                }}
              >
                Retake quiz
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const answeredCount = Object.keys(answers).length

  return (
    <div className="container page page-narrow">
      <div className="lesson-head">
        <h1>{quiz.title}</h1>
        <p className="muted">
          {quiz.questions.length} questions · {answeredCount} answered · 60% needed to pass
        </p>
      </div>
      {error && <div className="alert alert-error">{error}</div>}

      {quiz.questions.map((question, qi) => (
        <div key={question.id} className="quiz-question">
          <p className="quiz-text">
            {qi + 1}. {question.questionText}
          </p>
          <div className="quiz-options">
            {OPTION_KEYS.map((key, oi) => {
              const optionNumber = oi + 1
              const selected = answers[question.id] === optionNumber
              return (
                <label key={key} className={`quiz-option ${selected ? 'quiz-option-selected' : ''}`}>
                  <input
                    type="radio"
                    name={`question-${question.id}`}
                    checked={selected}
                    onChange={() => setAnswers((prev) => ({ ...prev, [question.id]: optionNumber }))}
                  />
                  <span>{question[key]}</span>
                </label>
              )
            })}
          </div>
        </div>
      ))}

      <button className="btn btn-primary btn-lg btn-block" onClick={submit} disabled={busy || answeredCount === 0}>
        {busy ? 'Submitting…' : `Submit answers (${answeredCount}/${quiz.questions.length})`}
      </button>
    </div>
  )
}
