import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ApiError, api } from '../lib/api'
import { isEmployee, useAuth } from '../lib/auth-context'
import { useDocumentTitle } from '../lib/useDocumentTitle'
import { AuthLayout, type AuthPoint } from '../components/AuthLayout'
import { PasswordField } from '../components/PasswordField'

const POINTS: AuthPoint[] = [
  {
    title: 'Instant recovery without waiting on email',
    body: 'Answer the security question on your account to set a new password right away.',
  },
  {
    title: 'Protected against guessing',
    body: 'Answers are stored hashed and locked temporarily after repeated wrong attempts.',
  },
  {
    title: 'Your wallet stays untouched',
    body: 'Resetting your password only updates sign-in access — balances and runs remain safe.',
  },
]

export function ForgotPassword() {
  const { user, booting } = useAuth()
  const navigate = useNavigate()
  useDocumentTitle('Reset password — Delta Global')

  const [email, setEmail] = useState('')
  const [question, setQuestion] = useState<string | null>(null)
  const [answer, setAnswer] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [alert, setAlert] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  if (!booting && user) {
    return <Navigate to={isEmployee(user) ? '/employee' : '/app'} replace />
  }

  async function onLookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAlert(null)
    setErrors({})

    const trimmed = email.trim()
    if (!trimmed) {
      setErrors({ email: 'Enter your email address.' })
      return
    }

    setBusy(true)
    try {
      const res = await api.post<{ data: { question: string } }>(
        '/auth/forgot-password/question',
        { email: trimmed },
        { auth: false },
      )
      setQuestion(res.data.question)
    } catch (caught) {
      if (caught instanceof ApiError) {
        setAlert(caught.message)
        setErrors(
          Object.fromEntries(
            Object.entries(caught.errors).map(([k, list]) => [k, list[0]]),
          ),
        )
      } else {
        setAlert('Something went wrong. Please try again.')
      }
    } finally {
      setBusy(false)
    }
  }

  async function onReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setAlert(null)
    setErrors({})

    const nextErrors: Record<string, string> = {}
    if (!answer.trim()) nextErrors.security_answer = 'Enter your security answer.'
    if (password.length < 8) nextErrors.password = 'Use at least 8 characters.'
    if (password !== passwordConfirmation) {
      nextErrors.password_confirmation = 'Both passwords must match.'
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setBusy(true)
    try {
      const res = await api.post<{ message: string }>(
        '/auth/forgot-password/reset',
        {
          email: email.trim(),
          security_answer: answer,
          password,
          password_confirmation: passwordConfirmation,
        },
        { auth: false },
      )
      navigate('/login', {
        replace: true,
        state: { notice: res.message || 'Your password has been reset. You can sign in now.' },
      })
    } catch (caught) {
      if (caught instanceof ApiError) {
        setAlert(caught.message)
        setErrors(
          Object.fromEntries(
            Object.entries(caught.errors).map(([k, list]) => [k, list[0]]),
          ),
        )
      } else {
        setAlert('Something went wrong. Please try again.')
      }
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Reset your password"
      lead={
        question
          ? 'Answer your security question and choose a new password.'
          : 'Enter your email address to view your security question.'
      }
      headline="Get back into your account safely."
      points={POINTS}
      footer={
        <p className="auth-alt">
          Remembered your password? <Link to="/login">Back to sign in</Link>
        </p>
      }
    >
      {alert && (
        <p className="form-alert" role="alert">
          {alert}
        </p>
      )}

      {!question ? (
        <form className="auth-form" onSubmit={onLookup} noValidate>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => setEmail(event.target.value)}
            />
            {errors.email && <p className="field-error">{errors.email}</p>}
          </div>

          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy && <span className="spinner spinner-sm" aria-hidden="true" />}
            {busy ? 'Checking account…' : 'Continue'}
          </button>
        </form>
      ) : (
        <form className="auth-form" onSubmit={onReset} noValidate>
          <div className="field">
            <label>Security question</label>
            <p className="field-hint" style={{ marginTop: 0, fontSize: '15px', color: 'var(--text-strong)' }}>
              {question}
            </p>
          </div>

          <div className="field">
            <label htmlFor="security_answer">Your answer</label>
            <input
              id="security_answer"
              name="security_answer"
              type="text"
              autoComplete="off"
              placeholder="Enter your answer"
              value={answer}
              aria-invalid={Boolean(errors.security_answer)}
              onChange={(event) => setAnswer(event.target.value)}
            />
            {errors.security_answer && (
              <p className="field-error">{errors.security_answer}</p>
            )}
          </div>

          <PasswordField
            id="password"
            label="New password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            error={errors.password}
            hint="At least 8 characters."
          />

          <PasswordField
            id="password_confirmation"
            label="Confirm new password"
            autoComplete="new-password"
            value={passwordConfirmation}
            onChange={setPasswordConfirmation}
            error={errors.password_confirmation}
          />

          <button className="btn btn-primary btn-lg" type="submit" disabled={busy}>
            {busy && <span className="spinner spinner-sm" aria-hidden="true" />}
            {busy ? 'Resetting password…' : 'Reset password'}
          </button>

          <p className="auth-alt" style={{ textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => {
                setQuestion(null)
                setAnswer('')
                setErrors({})
                setAlert(null)
              }}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--accent)',
                cursor: 'pointer',
                font: 'inherit',
                textDecoration: 'underline',
              }}
            >
              Use a different email
            </button>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}
