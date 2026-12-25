import { useEffect, useState, type FormEvent } from 'react'
import { ApiError, api } from '../../lib/api'
import { FALLBACK_SECURITY_QUESTIONS, fetchSecurityQuestions } from '../../lib/security-questions'
import { PasswordField } from '../PasswordField'

type StatusResponse = {
  data: {
    has_question: boolean
    question: string | null
    updated_at: string | null
  }
}

export function SecurityQuestionCard() {
  const [questions, setQuestions] = useState<string[]>(FALLBACK_SECURITY_QUESTIONS)
  const [hasQuestion, setHasQuestion] = useState(false)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [alert, setAlert] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    let live = true
    Promise.all([
      fetchSecurityQuestions(),
      api.get<StatusResponse>('/auth/security-question').catch(() => null),
    ]).then(([list, current]) => {
      if (!live) return
      setQuestions(list)
      if (current?.data) {
        setHasQuestion(current.data.has_question)
        if (current.data.question) setQuestion(current.data.question)
      }
      setLoading(false)
    })
    return () => {
      live = false
    }
  }, [])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice(null)
    setAlert(null)
    setErrors({})

    const nextErrors: Record<string, string> = {}
    if (!question) nextErrors.security_question = 'Select a security question.'
    if (answer.trim().length < 2) nextErrors.security_answer = 'Enter an answer (at least 2 characters).'
    if (!currentPassword) nextErrors.current_password = 'Enter your current password.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setBusy(true)
    try {
      const res = await api.post<StatusResponse & { message: string }>(
        '/auth/security-question',
        {
          current_password: currentPassword,
          security_question: question,
          security_answer: answer.trim(),
        },
      )
      setHasQuestion(res.data.has_question)
      setAnswer('')
      setCurrentPassword('')
      setNotice(res.message || 'Security question updated.')
    } catch (caught) {
      if (caught instanceof ApiError) {
        setAlert(caught.message)
        setErrors(
          Object.fromEntries(
            Object.entries(caught.errors).map(([k, list]) => [k, list[0]]),
          ),
        )
      } else {
        setAlert('Could not save your security question. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="app-card">
      <div className="app-card-head">
        <div>
          <h2>Security question</h2>
          <p className="app-card-sub">
            {loading
              ? 'Checking your recovery setup…'
              : hasQuestion
                ? 'Your security question is active. You can change it below.'
                : 'Not set yet. Add a security question so you can reset your password anytime.'}
          </p>
        </div>
      </div>

      {notice && (
        <p
          className="form-alert"
          role="status"
          style={{
            borderColor: 'rgba(16, 185, 129, 0.35)',
            background: 'rgba(16, 185, 129, 0.12)',
            color: '#6ee7b7',
            marginBottom: '16px',
          }}
        >
          {notice}
        </p>
      )}

      {alert && (
        <p className="form-alert" role="alert" style={{ marginBottom: '16px' }}>
          {alert}
        </p>
      )}

      <form className="auth-form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label htmlFor="sq_select">Security question</label>
          <select
            id="sq_select"
            name="security_question"
            value={question}
            aria-invalid={Boolean(errors.security_question)}
            onChange={(event) => setQuestion(event.target.value)}
            disabled={loading}
          >
            <option value="">Select a security question…</option>
            {questions.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
          {errors.security_question && (
            <p className="field-error">{errors.security_question}</p>
          )}
        </div>

        <div className="field">
          <label htmlFor="sq_answer">Security answer</label>
          <input
            id="sq_answer"
            name="security_answer"
            type="text"
            autoComplete="off"
            placeholder={hasQuestion ? 'Enter a new answer to update' : 'Enter your answer'}
            value={answer}
            aria-invalid={Boolean(errors.security_answer)}
            onChange={(event) => setAnswer(event.target.value)}
          />
          {errors.security_answer && (
            <p className="field-error">{errors.security_answer}</p>
          )}
        </div>

        <PasswordField
          id="sq_current_password"
          label="Current password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={setCurrentPassword}
          error={errors.current_password}
        />

        <div>
          <button className="btn btn-primary" type="submit" disabled={busy || loading}>
            {busy && <span className="spinner spinner-sm" aria-hidden="true" />}
            {busy ? 'Saving…' : hasQuestion ? 'Update security question' : 'Save security question'}
          </button>
        </div>
      </form>
    </section>
  )
}
