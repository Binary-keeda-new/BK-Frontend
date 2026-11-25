'use client'

import { useEffect, useState } from 'react'
import { Job } from '../types/jobs.types'
import { getAllJobs, deleteJob } from '../services/jobs.service'
import JobFormModal from './JobFormModal'
import DeleteConfirmationModal from '@/features/admin/question-bank/components/DeleteConfirmation'
import ToastContainer from '@/features/admin/question-bank/components/ToastContainer'
import { formatDeadline } from '@/shared/utils/jobDate'

type Toast = { id: string; message: string; type: 'success' | 'error' }

export default function JobsTable() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState<Job | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])

  const addToast = (message: string, type: 'success' | 'error') => {
    const id = crypto.randomUUID()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 2500)
  }

  const fetchJobs = async () => {
    try {
      setLoading(true)
      const data = await getAllJobs()
      setJobs(data)
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Failed to fetch jobs', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchJobs()
    const handleFocus = () => fetchJobs()
    window.addEventListener('focus', handleFocus)
    return () => window.removeEventListener('focus', handleFocus)
  }, [])

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleteLoading(true)
      await deleteJob(deleteTarget._id)
      setJobs((prev) => prev.filter((j) => j._id !== deleteTarget._id))
      setDeleteTarget(null)
      addToast('Job deleted successfully.', 'success')
    } catch (err) {
      addToast(err instanceof Error ? err.message : 'Error deleting job', 'error')
    } finally {
      setDeleteLoading(false)
    }
  }

  const handleOpenCreate = () => {
    setEditTarget(null)
    setIsModalOpen(true)
  }

  const handleOpenEdit = (job: Job) => {
    setEditTarget(job)
    setIsModalOpen(true)
  }

  const [selectedType, setSelectedType] = useState<'all' | 'private' | 'government' | 'internship'>('all')

  const displayedJobs = selectedType === 'all' ? jobs : jobs.filter((j) => j.type === selectedType)

  return (
    <main className="min-h-screen bg-[rgb(10,11,14)] px-6 py-10 text-white md:px-12 lg:px-20">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Jobs &amp; Internships</h1>
            <p className="mt-1 text-sm text-white/50">Manage private jobs, government openings, and internships.</p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="rounded-2xl bg-[rgb(241,90,34)] px-6 py-3 font-semibold transition-transform hover:scale-105 active:scale-95 self-start sm:self-auto"
          >
            + Add Opportunity
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="mb-8 flex flex-wrap gap-2">
          {(
            [
              { id: 'all', label: 'All', count: jobs.length },
              { id: 'private', label: 'Private', count: jobs.filter((j) => j.type === 'private').length },
              { id: 'government', label: 'Government', count: jobs.filter((j) => j.type === 'government').length },
              { id: 'internship', label: 'Internships', count: jobs.filter((j) => j.type === 'internship').length },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedType(tab.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                selectedType === tab.id
                  ? 'bg-[rgb(241,90,34)] text-white shadow-lg shadow-[rgb(241,90,34)]/20'
                  : 'bg-[rgb(19,20,27)] text-white/60 hover:text-white border border-white/5'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  selectedType === tab.id ? 'bg-black/20 text-white' : 'bg-white/10 text-white/60'
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex h-40 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-[rgb(241,90,34)] border-t-transparent"></div>
          </div>
        ) : displayedJobs.length === 0 ? (
          <div className="rounded-3xl bg-[rgb(19,20,27)] p-12 text-center text-white/50">
            {selectedType === 'all'
              ? 'No opportunities available. Add one to get started.'
              : `No ${selectedType} listings found.`}
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {displayedJobs.map((job) => (
              <div
                key={job._id}
                className="group flex h-full flex-col rounded-3xl bg-[rgb(19,20,27)] p-6 transition-colors hover:bg-[rgb(25,26,35)]"
              >
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-bold text-white">{job.title}</h2>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium capitalize border ${
                      job.type === 'government'
                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                        : job.type === 'internship'
                        ? 'bg-purple-500/10 text-purple-400 border-purple-500/20'
                        : 'bg-[rgb(241,90,34)]/10 text-[rgb(241,90,34)] border-[rgb(241,90,34)]/20'
                    }`}
                  >
                    {job.type}
                  </span>
                </div>

                <p className="mt-1 text-sm font-medium text-white/70">{job.company}</p>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-white/50">
                  {job.location && (
                    <span className="flex items-center gap-1">📍 {job.location}</span>
                  )}
                  {job.salary && (
                    <span className="flex items-center gap-1 text-emerald-400 font-medium">
                      {job.type === 'internship' ? '💵' : '💰'} {job.salary}
                    </span>
                  )}
                  {(job.lastDateToApply || job.lastDate) && (
                    <span className="flex items-center gap-1 text-amber-400 font-medium">
                      📅 Last Date: {formatDeadline(job.lastDateToApply || job.lastDate)}
                    </span>
                  )}
                </div>

                <p className="mt-3 flex-grow text-sm text-white/60 line-clamp-3 whitespace-pre-line">
                  {job.description}
                </p>

                {job.type === 'government' && (
                  <div className="mt-4 flex flex-wrap gap-2 pt-2 border-t border-white/5 text-xs">
                    {job.admitCardUrl ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 text-amber-400 font-medium">
                        🎟️ Admit Card Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-white/40">
                        🎟️ No Admit Card
                      </span>
                    )}

                    {job.resultUrl ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-emerald-400 font-medium">
                        🏆 Result Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1 text-white/40">
                        🏆 No Result
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => handleOpenEdit(job)}
                    className="rounded-xl border border-white/10 px-4 py-2 text-sm font-medium transition-colors hover:bg-white/5"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => setDeleteTarget(job)}
                    className="rounded-xl border border-red-900/50 px-4 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-500/10"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <JobFormModal
          isOpen={isModalOpen}
          editTarget={editTarget}
          onClose={() => setIsModalOpen(false)}
          onSuccess={async (job) => {
            await fetchJobs()
            addToast(
              editTarget ? 'Job updated successfully.' : 'Job created successfully.',
              'success'
            )
          }}
        />

        <DeleteConfirmationModal
          isOpen={!!deleteTarget}
          onClose={() => {
            if (!deleteLoading) setDeleteTarget(null)
          }}
          onConfirm={handleDelete}
          loading={deleteLoading}
          title="Delete Job"
          description={
            deleteTarget
              ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
              : ''
          }
        />

        <ToastContainer toasts={toasts} />
      </div>
    </main>
  )
}
