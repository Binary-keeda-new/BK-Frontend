'use client';

import { useRouter } from 'next/navigation';
import { UserTest, UserTestSection } from '../types/test.types';

export type SectionAttemptItem = {
  sectionId: string;
  title?: string;
  type?: string;
  order?: number;
  status: 'completed' | 'in_progress' | 'not_started' | 'locked';
  isEditable?: boolean;
};

type Props = {
  test: UserTest;
  enabledSectionIndex: number;
  completedSectionIds: string[];
  attemptSections?: SectionAttemptItem[];
  onBack: () => void;
  onAttemptSection?: (section: UserTestSection, index: number) => void;
  navigationMode?: 'free' | 'sequential';
  mode?: 'attempt' | 'review';
  onReviewSection?: (section: UserTestSection, index: number) => void;
};

export default function TestSectionsPreview({
  test,
  enabledSectionIndex,
  completedSectionIds,
  attemptSections = [],
  onBack,
  onAttemptSection,
  navigationMode = 'sequential',
  onReviewSection,
  mode = 'attempt',
}: Props) {
  const isPreviewMode = mode === 'review';
  const router = useRouter();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      {/* Top Navigation */}
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (isPreviewMode) {
              router.push('/user/practice/test');
            } else {
              onBack();
            }
          }}
          className="rounded-xl border border-[var(--border,#262936)] bg-[var(--surface,#161820)] px-4 py-2 text-xs md:text-sm font-semibold text-[var(--muted2,#8a8a9a)] hover:text-white transition"
        >
          ← {isPreviewMode ? 'Back to Test Section' : 'Back to Tests'}
        </button>

        <span className="text-xs font-semibold text-[var(--muted2,#8a8a9a)]">
          {test.title} · {test.sections.length} {test.sections.length === 1 ? 'Section' : 'Sections'}
        </span>
      </div>

      {/* Main Container */}
      <div className="rounded-3xl border border-[var(--border,#262936)] bg-[var(--surface,#161820)] p-6 md:p-8 shadow-xl">
        {/* Title & Guidance */}
        <div className="mb-8 text-center max-w-xl mx-auto">
          <h1 className="text-2xl md:text-3xl font-extrabold text-[var(--text,#f0f0f4)] tracking-tight">
            {isPreviewMode ? 'Review Test Sections' : 'Test Sections'}
          </h1>
          <p className="mt-2 text-sm text-[var(--muted2,#8a8a9a)]">
            {isPreviewMode
              ? 'Select any section below to review questions and answers.'
              : 'Complete each section in order. Once a section is submitted, you cannot return to it.'}
          </p>
        </div>

        {/* Dynamic Grid of Section Cards (A, B, C, D...) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(!test.sections || test.sections.length === 0) ? (
            <div className="col-span-full py-12 text-center text-sm text-[var(--muted2,#8a8a9a)]">
              No sections have been added to this test yet.
            </div>
          ) : (() => {
            // Calculate first incomplete section index in sequential order
            const currentSequentialIndex = test.sections.findIndex((s) => {
              const saItem = attemptSections.find(
                (as) => as.sectionId?.toString() === s._id?.toString()
              );
              const isComp =
                completedSectionIds.includes(s._id) ||
                saItem?.status === 'completed';
              return !isComp;
            });

            return test.sections.map((section, index) => {
              const letter = String.fromCharCode(65 + index); // A, B, C, D...
              const sa = attemptSections.find(
                (s) => s.sectionId?.toString() === section._id?.toString()
              );

              // Determine Authoritative State
              const isCompleted =
                completedSectionIds.includes(section._id) ||
                sa?.status === 'completed';

              const isResumable = sa?.status === 'in_progress';

              const isEligible =
                navigationMode === 'free'
                  ? !isCompleted
                  : index === (currentSequentialIndex !== -1 ? currentSequentialIndex : enabledSectionIndex);

              const isActive = isPreviewMode
                ? true
                : !isCompleted && isEligible;

              const isLocked = !isPreviewMode && !isCompleted && !isActive;

              return (
                <div
                  key={section._id}
                  className={`rounded-2xl border p-5 flex flex-col justify-between transition-all duration-200 ${
                    isCompleted
                      ? 'border-[#f15a22]/50 bg-[#f15a22]/5 shadow-sm'
                      : isActive
                      ? 'border-emerald-500/60 bg-emerald-500/5 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/20'
                      : 'border-[var(--border,#262936)] bg-[var(--surface2,#1e2028)]/40 opacity-50'
                  }`}
                >
                  {/* Top Section Info */}
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      {/* Visual Section Letter Icon */}
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl border text-xl font-black ${
                          isCompleted
                            ? 'border-[#f15a22]/60 bg-[#f15a22]/15 text-[#f15a22]'
                            : isActive
                            ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-400'
                            : 'border-[var(--border,#262936)] bg-[var(--surface2,#1e2028)] text-[var(--muted2,#8a8a9a)]'
                        }`}
                      >
                        {letter}
                      </div>

                      {/* Status Pill Badge */}
                      <span
                        className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-lg border ${
                          isCompleted
                            ? 'border-[#f15a22]/40 bg-[#f15a22]/10 text-[#f15a22]'
                            : isActive
                            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400'
                            : 'border-[var(--border,#262936)] bg-white/5 text-[var(--muted2,#8a8a9a)]'
                        }`}
                      >
                        {isPreviewMode
                          ? 'Review'
                          : isCompleted
                          ? 'Done'
                          : isResumable
                          ? 'In Progress'
                          : isActive
                          ? 'Active'
                          : 'Locked'}
                      </span>
                    </div>

                    <h3 className="text-base md:text-lg font-bold text-[var(--text,#f0f0f4)] line-clamp-1">
                      Section {letter}{section.title ? `: ${section.title}` : ` (${section.type === 'coding' ? 'Coding' : 'MCQ / Objective'})`}
                    </h3>

                    <p className="mt-1 text-xs text-[var(--muted2,#8a8a9a)]">
                      {section.type === 'mcq' ? 'MCQ / Objective' : 'Coding'} ·{' '}
                      {section.numberOfQuestions || 0} Questions ·{' '}
                      {section.duration || 0} Mins
                    </p>
                  </div>

                  {/* Bottom Action Button */}
                  <div className="mt-6 pt-4 border-t border-[var(--border,#262936)]/60">
                    <button
                      type="button"
                      disabled={!isActive || isCompleted}
                      onClick={() => {
                        if (isPreviewMode) {
                          onReviewSection?.(section, index);
                          return;
                        }
                        onAttemptSection?.(section, index);
                      }}
                      className={`w-full rounded-xl py-3 text-sm font-bold transition flex items-center justify-center ${
                        isPreviewMode
                          ? 'border border-sky-500/40 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 cursor-pointer'
                          : isCompleted
                          ? 'border border-[#f15a22]/40 bg-[#f15a22]/15 text-[#f15a22] cursor-not-allowed opacity-90'
                          : isActive
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-[0.98]'
                          : 'border border-[var(--border,#262936)] bg-white/5 text-[var(--muted2,#8a8a9a)] cursor-not-allowed'
                      }`}
                    >
                      {isPreviewMode
                        ? `Review Section ${letter}`
                        : isCompleted
                        ? 'Done'
                        : isResumable
                        ? 'Resume Section'
                        : isActive
                        ? 'Start Section'
                        : 'Locked'}
                    </button>
                  </div>
                </div>
              );
            });
          })()}
        </div>
      </div>
    </div>
  );
}