'use client'

import { useState } from 'react'
import OptionRow from './OptionRow'
import { QUIZ_CATEGORIES } from '@/shared/constants/quizCategories'

export type NewQuestion = {
  question: string
  options: string[]
  correctOptions: string[]
  positiveMarks: number
  negativeMarks: number
  questionType: 'MCQ' | 'MSQ' | 'NAT'
  imageUrl?: string | null
  solution?: string
  solutionMedia?: string | null
  category: string
  subcategory: string
  topic: string
  subTopic?: string
  exam?: string
  year?: number | null
}

type Props = {
  draft: NewQuestion
  setDraft: React.Dispatch<React.SetStateAction<NewQuestion>>
}

function makeOptionHandlers(
  draft: NewQuestion,
  setDraft: React.Dispatch<React.SetStateAction<NewQuestion>>
) {
  const updateOption = (i: number, val: string) => {
    const old = draft.options[i]
    const opts = draft.options.map((o, idx) => (idx === i ? val : o))
    const correct = draft.correctOptions.map((c) => (c === old ? val : c))

    setDraft((prev) => ({
      ...prev,
      options: opts,
      correctOptions: correct,
    }))
  }

  const toggleCorrect = (i: number) => {
    const opt = draft.options[i]
    if (!opt.trim()) return

    setDraft((prev) => {
      if (prev.questionType === 'MCQ') {
        return {
          ...prev,
          correctOptions: [opt],
        }
      }

      return {
        ...prev,
        correctOptions: prev.correctOptions.includes(opt)
          ? prev.correctOptions.filter((c) => c !== opt)
          : [...prev.correctOptions, opt],
      }
    })
  }

  const addOption = () => {
    setDraft((prev) => ({
      ...prev,
      options: [...prev.options, ''],
    }))
  }

  const removeOption = (i: number) => {
    const removed = draft.options[i]

    setDraft((prev) => ({
      ...prev,
      options: prev.options.filter((_, idx) => idx !== i),
      correctOptions: prev.correctOptions.filter((c) => c !== removed),
    }))
  }

  return { updateOption, toggleCorrect, addOption, removeOption }
}

export default function QuestionForm({
  draft,
  setDraft,
}: Props) {
  const { updateOption, toggleCorrect, addOption, removeOption } =
    makeOptionHandlers(draft, setDraft)
  const [imageUploading, setImageUploading] = useState(false)

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs text-white/50">Question *</label>
        <textarea
          value={draft.question}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, question: e.target.value }))
          }
          placeholder="Enter question text..."
          rows={3}
          className="w-full resize-none rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs text-white/50">Question Type</label>
        <select
          value={draft.questionType}
          onChange={(e) => {
            const value = e.target.value as 'MCQ' | 'MSQ' | 'NAT'

            setDraft((prev) => ({
              ...prev,
              questionType: value,
              options:
                value === 'NAT'
                  ? []
                  : prev.options.length
                  ? prev.options
                  : ['', '', '', ''],
              correctOptions: [],
            }))
          }}
          className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
        >
          <option value="MCQ">MCQ</option>
          <option value="MSQ">MSQ</option>
          <option value="NAT">NAT</option>
        </select>
      </div>

      <div className="space-y-2">
        <label className="mb-1 block text-xs text-white/50">Image</label>

        <input
          type="text"
          value={draft.imageUrl ?? ''}
          onChange={(e) =>
            setDraft((prev) => ({
              ...prev,
              imageUrl: e.target.value,
            }))
          }
          placeholder="Paste image URL"
          className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
        />

        <div className="text-center text-xs text-white/30">OR</div>

        <input
          type="file"
          accept="image/*"
          disabled={imageUploading}
          onChange={async (e) => {
            const input = e.target
            const file = input.files?.[0]
            if (!file) return

            setImageUploading(true)
            try {
              const { uploadAdminImage } = await import('@/shared/services/upload.service')
              const url = await uploadAdminImage(file, 'qbank')
              setDraft((prev) => ({ ...prev, imageUrl: url }))
            } catch (err) {
              alert(err instanceof Error ? err.message : 'Failed to upload image')
            } finally {
              setImageUploading(false)
              input.value = ''
            }
          }}
          className="w-full text-xs text-white/60"
        />

        {imageUploading && (
          <p role="status" className="text-xs text-[rgb(241,90,34)]">Uploading image…</p>
        )}

        {draft.imageUrl && (
          <div className="mt-2 overflow-hidden rounded-xl ring-1 ring-white/10">
            <img
              src={draft.imageUrl}
              alt="Preview"
              className="max-h-48 w-full object-contain bg-[rgb(10,11,14)]"
            />
          </div>
        )}
      </div>

      {draft.questionType !== 'NAT' && (
        <div>
          <label className="mb-1 block text-xs text-white/50">
            Options * — click letter to mark correct
          </label>

          <div className="space-y-2">
            {draft.options.map((opt, i) => (
              <OptionRow
                key={i}
                index={i}
                value={opt}
                isCorrect={draft.correctOptions.includes(opt) && opt.trim() !== ''}
                onChange={(val) => updateOption(i, val)}
                onToggleCorrect={() => toggleCorrect(i)}
                onRemove={() => removeOption(i)}
                canRemove={draft.options.length > 2}
              />
            ))}
          </div>

          {draft.options.length < 6 && (
            <button
              type="button"
              onClick={addOption}
              className="mt-2 text-xs text-[rgb(241,90,34)] hover:underline"
            >
              + Add option
            </button>
          )}
        </div>
      )}

      {draft.questionType === 'NAT' && (
        <div>
          <label className="mb-1 block text-xs text-white/50">Answer *</label>
          <input
            type="text"
            value={draft.correctOptions[0] ?? ''}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                correctOptions: [e.target.value],
              }))
            }
            placeholder="Enter correct answer"
            className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
          />
        </div>
      )}

      <div className="space-y-3 rounded-xl ring-1 ring-white/10 p-4 bg-white/5">
        <h3 className="text-sm font-semibold text-white">Metadata & Solution</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs text-white/50">Category *</label>
            <select
              value={draft.category}
              onChange={(e) => setDraft((prev) => ({ ...prev, category: e.target.value, subcategory: '', topic: '' }))}
              className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
            >
              <option value="">Select Category</option>
              {Object.keys(QUIZ_CATEGORIES).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/50">Subcategory *</label>
            <select
              value={draft.subcategory}
              onChange={(e) => setDraft((prev) => ({ ...prev, subcategory: e.target.value, topic: '' }))}
              disabled={!draft.category}
              className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)] disabled:opacity-50"
            >
              <option value="">Select Subcategory</option>
              {draft.category && QUIZ_CATEGORIES[draft.category as keyof typeof QUIZ_CATEGORIES] && Object.keys(QUIZ_CATEGORIES[draft.category as keyof typeof QUIZ_CATEGORIES]).map(sub => (
                <option key={sub} value={sub}>{sub}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/50">Topic *</label>
            {draft.category && draft.subcategory && (QUIZ_CATEGORIES[draft.category as keyof typeof QUIZ_CATEGORIES] as any)?.[draft.subcategory]?.length > 0 ? (
              <select
                value={draft.topic}
                onChange={(e) => setDraft((prev) => ({ ...prev, topic: e.target.value }))}
                className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
              >
                <option value="">Select Topic</option>
                {(QUIZ_CATEGORIES[draft.category as keyof typeof QUIZ_CATEGORIES] as any)[draft.subcategory].map((top: string) => (
                  <option key={top} value={top}>{top}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={draft.topic}
                onChange={(e) => setDraft((prev) => ({ ...prev, topic: e.target.value }))}
                placeholder="E.g., Algorithms"
                className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
              />
            )}
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/50">SubTopic</label>
            <input
              type="text"
              value={draft.subTopic ?? ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, subTopic: e.target.value }))}
              placeholder="E.g., Trees"
              className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/50">Exam</label>
            <input
              type="text"
              value={draft.exam ?? ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, exam: e.target.value }))}
              placeholder="E.g., GATE 2023"
              className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-white/50">Year</label>
            <input
              type="number"
              value={draft.year ?? ''}
              onChange={(e) => setDraft((prev) => ({ ...prev, year: e.target.value ? parseInt(e.target.value) : null }))}
              placeholder="E.g., 2023"
              className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/50">Solution Explanation</label>
          <textarea
            value={draft.solution ?? ''}
            onChange={(e) => setDraft((prev) => ({ ...prev, solution: e.target.value }))}
            placeholder="Explain the correct answer..."
            rows={5}
            className="w-full resize-y rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)] leading-relaxed whitespace-pre-wrap break-words"
          />

          {/* Solution Image Upload / URL */}
          <div className="mt-2.5 space-y-1.5">
            <label className="block text-xs text-white/50">Solution Image (Optional)</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={draft.solutionMedia ?? ''}
                onChange={(e) => setDraft((prev) => ({ ...prev, solutionMedia: e.target.value }))}
                placeholder="Paste solution image URL"
                className="flex-1 rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-xs text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
              />
              <label className="flex items-center gap-1.5 rounded-xl border border-[rgb(241,90,34)]/40 bg-[rgb(241,90,34)]/10 px-3 py-2 text-xs font-semibold text-[rgb(241,90,34)] hover:bg-[rgb(241,90,34)] hover:text-white cursor-pointer transition-colors">
                <span>Upload</span>
                <input
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      const { uploadAdminImage } = await import('@/shared/services/upload.service');
                      const url = await uploadAdminImage(file, 'qbank');
                      setDraft((prev) => ({ ...prev, solutionMedia: url }));
                    } catch (err: any) {
                      alert(err.message || 'Failed to upload solution image');
                    }
                  }}
                />
              </label>
            </div>

            {draft.solutionMedia && (
              <div className="relative mt-2 inline-block">
                <img
                  src={draft.solutionMedia}
                  alt="Solution preview"
                  className="max-h-36 max-w-full rounded-xl border border-white/10 object-contain bg-black/30"
                />
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, solutionMedia: null }))}
                  className="absolute top-1.5 right-1.5 rounded-lg bg-black/70 p-1 text-white hover:bg-red-500 transition-colors"
                  title="Remove solution image"
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs text-white/50">
            Positive marks
          </label>
          <input
            type="number"
            min={0}
            value={draft.positiveMarks}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                positiveMarks: parseFloat(e.target.value) || 0,
              }))
            }
            className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs text-white/50">
            Negative marks
          </label>
          <input
            type="number"
            min={0}
            value={draft.negativeMarks}
            onChange={(e) =>
              setDraft((prev) => ({
                ...prev,
                negativeMarks: parseFloat(e.target.value) || 0,
              }))
            }
            className="w-full rounded-xl bg-[rgb(10,11,14)] px-3 py-2 text-sm text-white ring-1 ring-white/10 focus:outline-none focus:ring-[rgb(241,90,34)]"
          />
        </div>
      </div>

    </div>
  )
}