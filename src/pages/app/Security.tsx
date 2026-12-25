import { AppPageHead } from '../../components/app/AppPageHead'
import { SecurityQuestionCard } from '../../components/app/SecurityQuestionCard'

export function Security() {
  return (
    <div className="app-page">
      <AppPageHead
        eyebrow="Account"
        title="Security"
        lead="Configure your security question so you can recover access if you forget your password."
      />
      <SecurityQuestionCard />
    </div>
  )
}
