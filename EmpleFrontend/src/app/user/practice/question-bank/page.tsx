import { Suspense } from 'react'
import QuestionBankHome from '@/features/user/practice/question-bank/pages/QuestionBankHome'

export default function Page() {
  // The page reads the filters from the address, which needs a Suspense boundary.
  return (
    <Suspense fallback={null}>
      <QuestionBankHome />
    </Suspense>
  )
}
