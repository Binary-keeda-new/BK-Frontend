'use client'

type Tab = 'question-bank' | 'question-library'

const TABS: [Tab, string, string][] = [
  ['question-bank', 'Question Banks', 'For quizzes and tests'],
  ['question-library', 'Practice Library', 'For student practice'],
]

/** Switches between the existing question banks and the student practice library. */
export default function QuestionBankTabs({ active, onChange }: { active: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav aria-label="Question Bank sections" className="flex flex-wrap gap-2 px-4 pt-5 sm:px-6 lg:px-8">
      {TABS.map(([tab, label, hint]) => (
        <button
          key={tab}
          type="button"
          aria-current={active === tab ? 'page' : undefined}
          onClick={() => onChange(tab)}
          className={`rounded-2xl border px-4 py-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--clr-accent)] ${
            active === tab
              ? 'border-[var(--clr-accent)] bg-[var(--clr-accent3)] text-[var(--clr-accent)]'
              : 'border-[var(--clr-border2)] text-[var(--clr-text2)] hover:border-[var(--clr-accent)]'
          }`}
        >
          <span className="block text-sm font-bold">{label}</span>
          <span className="block text-[11px] opacity-80">{hint}</span>
        </button>
      ))}
    </nav>
  )
}
