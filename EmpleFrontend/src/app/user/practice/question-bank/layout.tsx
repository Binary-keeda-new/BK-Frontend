import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Question Bank | Emple',
}

/**
 * On a phone the student shell already leaves a narrow icon bar and 24px of padding on each side,
 * which left question and solution pictures about 40% of the screen. Only for the Question Bank,
 * and only below the `sm` breakpoint, the content takes back 16px of that padding on each side;
 * the shell and every other page are untouched.
 */
export default function QuestionBankLayout({ children }: { children: React.ReactNode }) {
  return <div className="-mx-4 sm:mx-0">{children}</div>
}
