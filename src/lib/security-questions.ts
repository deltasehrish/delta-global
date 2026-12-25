import { api } from './api'

export const FALLBACK_SECURITY_QUESTIONS = [
  'What was the name of your first school?',
  'What is the name of the city where you were born?',
  'What was the name of your first pet?',
  "What is your mother's maiden name?",
  'What was the make or model of your first vehicle?',
  'What is your favorite childhood book or movie?',
  'What is the name of the street you grew up on?',
  "What is your favorite teacher's last name?",
]

export async function fetchSecurityQuestions(): Promise<string[]> {
  try {
    const res = await api.get<{ data: string[] }>('/security-questions')
    return Array.isArray(res.data) && res.data.length > 0
      ? res.data
      : FALLBACK_SECURITY_QUESTIONS
  } catch {
    return FALLBACK_SECURITY_QUESTIONS
  }
}
