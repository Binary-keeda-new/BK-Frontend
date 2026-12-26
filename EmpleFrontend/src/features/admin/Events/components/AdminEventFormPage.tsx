'use client'

import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Upload, RefreshCw, X, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { Event, EventFormData, EventType } from '../types'
import { createEvent, updateEvent } from '../services/events.service'
import { uploadAdminImage } from '@/shared/services/upload.service'
import AdminDatePicker from './AdminDatePicker'

const EMPTY_FORM: EventFormData = {
  title: '',
  description: '',
  type: 'hackathon',
  category: '',
  date: '',
  startDate: '',
  endDate: '',
  registrationLink: '',
  registrationOpen: true,
  organiser: '',
  banner: '',
  eligibility: '',
  rulesAndGuidelines: '',
  teamSizeMin: 1,
  teamSizeMax: 1,
  problemStatement: '',
  rewards: '',
  solutionReveal: '',
  solutionRevealLink: '',
}

const TYPE_LABELS: Record<EventType, string> = {
  hackathon: 'Hackathon',
  techfest: 'Techfest',
  'our-hackathon': 'Emple Events',
}

interface Props {
  editTarget: Event | null
  defaultType: EventType
  onCancel: () => void
  onSuccess: (event: Event) => void
}

export default function AdminEventFormPage({ editTarget, defaultType, onCancel, onSuccess }: Props) {
  const [formData, setFormData] = useState<EventFormData>({ ...EMPTY_FORM, type: defaultType })
  const [loading, setLoading] = useState(false)
  const [bannerFile, setBannerFile] = useState<File | null>(null)
  const [bannerPreviewUrl, setBannerPreviewUrl] = useState<string>('')
  const [bannerError, setBannerError] = useState<string | null>(null)
  const [uploadingBanner, setUploadingBanner] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const objectUrlRef = useRef<string | null>(null)

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setBannerFile(null)
    setBannerError(null)

    if (editTarget) {
      const { ...rest } = editTarget
      const initialBanner = rest.banner ?? ''
      setBannerPreviewUrl(initialBanner)

      setFormData({
        ...EMPTY_FORM,
        ...rest,
        category: rest.category ?? '',
        banner: initialBanner,
        startDate: rest.startDate ?? '',
        endDate: rest.endDate ?? '',
        eligibility: rest.eligibility ?? '',
        rulesAndGuidelines: rest.rulesAndGuidelines ?? '',
        teamSizeMin: rest.teamSizeMin ?? 1,
        teamSizeMax: rest.teamSizeMax ?? 1,
        problemStatement: rest.problemStatement ?? '',
        rewards: rest.rewards ?? '',
        solutionReveal: rest.solutionReveal ?? '',
        solutionRevealLink: rest.solutionRevealLink ?? '',
      })
    } else {
      setBannerPreviewUrl('')
      setFormData({ ...EMPTY_FORM, type: defaultType })
    }
  }, [editTarget, defaultType])

  const handleFileSelected = (file: File) => {
    setBannerError(null)

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    const allowedExts = ['.jpg', '.jpeg', '.png', '.webp']

    if (!allowedTypes.includes(file.type.toLowerCase()) && !allowedExts.includes(ext)) {
      setBannerError('Invalid format. Please select a JPG, PNG, or WebP image.')
      return
    }

    const MAX_SIZE = 5 * 1024 * 1024 // 5 MB
    if (file.size > MAX_SIZE) {
      setBannerError('File size exceeds the 5 MB limit. Please select a smaller image.')
      return
    }

    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
    }

    const preview = URL.createObjectURL(file)
    objectUrlRef.current = preview
    setBannerFile(file)
    setBannerPreviewUrl(preview)
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelected(file)
    }
    e.target.value = ''
  }

  const handleRemoveBanner = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current)
      objectUrlRef.current = null
    }
    setBannerFile(null)
    setBannerPreviewUrl('')
    setFormData((prev) => ({ ...prev, banner: '' }))
    setBannerError(null)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.date) return
    try {
      setLoading(true)
      let finalBannerUrl = formData.banner

      // Upload newly selected image file to permanent storage
      if (bannerFile) {
        setUploadingBanner(true)
        try {
          finalBannerUrl = await uploadAdminImage(bannerFile, 'events')
        } catch (uploadErr) {
          const errMsg = uploadErr instanceof Error ? uploadErr.message : 'Failed to upload banner image.'
          setBannerError(errMsg)
          setLoading(false)
          setUploadingBanner(false)
          return
        }
        setUploadingBanner(false)
      } else if (!bannerPreviewUrl) {
        finalBannerUrl = ''
      }

      const finalData: EventFormData = {
        ...formData,
        banner: finalBannerUrl,
      }
      const result = editTarget ? await updateEvent(editTarget._id, finalData) : await createEvent(finalData)
      onSuccess(result)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
      setUploadingBanner(false)
    }
  }

  const isEdit = !!editTarget
  const isOurHackathon = formData.type === 'our-hackathon'

  return (
    <div className="p-7 max-w-3xl mx-auto">
      {/* Header */}
      <button onClick={onCancel} className="flex items-center gap-1.5 text-white/50 hover:text-white text-sm transition mb-4">
        <ArrowLeft size={14} /> Back to Events
      </button>

      <div className="mb-6">
        <h1 className="text-white text-2xl font-bold">{isEdit ? 'Edit Event' : 'Create Event'}</h1>
        <p className="text-white/40 text-sm mt-1">
          {isEdit ? 'Update the event details below.' : `Fill in the details to post a new ${TYPE_LABELS[formData.type]}.`}
        </p>
      </div>

      <div className="space-y-4">

        {/* Title */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/75">Title</label>
          <input
            name="title"
            placeholder="Enter event title"
            value={formData.title}
            onChange={handleChange}
            className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
          />
        </div>

        {/* Organiser + Type */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">Organiser</label>
            <input
              name="organiser"
              placeholder="e.g. Devfolio"
              value={formData.organiser}
              onChange={handleChange}
              className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">Event Type</label>
            <select
              name="type"
              value={formData.type}
              onChange={handleChange}
              disabled={!!editTarget}
              className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 disabled:opacity-50"
            >
              <option value="hackathon">Hackathon</option>
              <option value="techfest">Techfest</option>
              <option value="our-hackathon">Emple Events</option>
            </select>
          </div>
        </div>

        {/* Category (independent of Event Type; optional) */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/75">Category</label>
          <select
            name="category"
            value={formData.category}
            onChange={handleChange}
            className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10"
          >
            <option value="">No category</option>
            <option value="accessories">Accessories</option>
          </select>
        </div>

        {/* Description */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/75">Description</label>
          <textarea
            name="description"
            placeholder="Enter event description"
            value={formData.description}
            onChange={handleChange}
            rows={4}
            className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
          />
        </div>

        {/* Event Date + Registration Link */}
        <div className="grid grid-cols-2 gap-4">
          <AdminDatePicker
            label="Event Date"
            name="date"
            value={formData.date}
            onChange={(name, val) => setFormData((prev) => ({ ...prev, [name]: val }))}
            required
          />
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">Registration Link</label>
            <input
              name="registrationLink"
              placeholder="https://..."
              value={formData.registrationLink}
              onChange={handleChange}
              className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
            />
          </div>
        </div>

        {/* Start + End Date */}
        <div className="grid grid-cols-2 gap-4">
          <AdminDatePicker
            label="Start Date"
            name="startDate"
            value={formData.startDate}
            onChange={(name, val) => setFormData((prev) => ({ ...prev, [name]: val }))}
          />
          <AdminDatePicker
            label="End Date"
            name="endDate"
            value={formData.endDate}
            onChange={(name, val) => setFormData((prev) => ({ ...prev, [name]: val }))}
          />
        </div>

        {/* Upload Banner Image Component */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div>
              <label className="text-sm font-medium text-white/80">Upload Banner Image</label>
              <p className="text-xs text-white/35 mt-0.5">
                Recommended 1200×400px (3:1 ratio) · Max 5 MB · JPG, PNG, WebP
              </p>
            </div>
            {bannerFile && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                <CheckCircle2 size={12} /> Ready to upload on save
              </span>
            )}
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileInputChange}
            className="hidden"
          />

          {bannerPreviewUrl ? (
            /* Banner Preview Container with Replace / Remove controls */
            <div className="relative w-full min-h-[220px] max-h-[380px] rounded-2xl bg-[#0a0b0e] ring-1 ring-white/10 overflow-hidden flex items-center justify-center p-3 group">
              {/* Subtle ambient backdrop to fill empty space naturally */}
              <img
                src={bannerPreviewUrl}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-15 scale-110 pointer-events-none"
              />

              {/* Uncropped, full foreground image */}
              <img
                src={bannerPreviewUrl}
                alt="Banner preview"
                className="relative z-10 max-w-full max-h-[350px] w-auto h-auto object-contain block mx-auto rounded-lg shadow-sm"
              />

              {/* Status Overlay Badge */}
              <div className="absolute top-3 left-3 z-20">
                <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full backdrop-blur-md shadow-md ${
                  bannerFile
                    ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/30'
                    : 'bg-black/70 text-white/80 border border-white/15'
                }`}>
                  {bannerFile ? '● New Image Selected' : '● Current Saved Banner'}
                </span>
              </div>

              {/* Action Controls */}
              <div className="absolute bottom-3 right-3 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-black/80 hover:bg-black text-white text-xs font-medium border border-white/20 transition shadow-lg backdrop-blur-sm cursor-pointer"
                >
                  <RefreshCw size={13} /> Replace Image
                </button>
                <button
                  type="button"
                  onClick={handleRemoveBanner}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900/90 text-red-200 text-xs font-medium border border-red-500/30 transition shadow-lg backdrop-blur-sm cursor-pointer"
                >
                  <X size={13} /> Remove
                </button>
              </div>

              {/* Uploading Spinner Overlay */}
              {uploadingBanner && (
                <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-2 bg-black/75 backdrop-blur-xs">
                  <Loader2 size={26} className="text-[rgb(241,90,34)] animate-spin" />
                  <span className="text-xs font-medium text-white/80">Uploading banner to storage...</span>
                </div>
              )}
            </div>
          ) : (
            /* Drag and Drop Upload Area */
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={(e) => {
                e.preventDefault()
                setIsDragging(false)
              }}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                const file = e.dataTransfer.files?.[0]
                if (file) handleFileSelected(file)
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`w-full min-h-[190px] rounded-2xl border-2 border-dashed transition flex flex-col items-center justify-center gap-3 p-6 cursor-pointer text-center ${
                isDragging
                  ? 'border-[rgb(241,90,34)] bg-[rgb(241,90,34)]/5'
                  : 'border-white/15 hover:border-[rgb(241,90,34)]/50 bg-[rgb(10,11,14)]'
              }`}
            >
              <div className="w-12 h-12 rounded-2xl bg-[rgb(19,20,27)] border border-white/10 flex items-center justify-center text-[rgb(241,90,34)] shadow-md">
                <Upload size={22} />
              </div>

              <div className="max-w-sm">
                <p className="text-white text-sm font-semibold">
                  Drag & drop your banner image here, or{' '}
                  <span className="text-[rgb(241,90,34)] hover:underline">Choose Image</span>
                </p>
                <p className="text-xs text-white/40 mt-1">
                  Supports landscape, portrait, and square · JPG, PNG, or WebP up to 5 MB
                </p>
              </div>
            </div>
          )}

          {/* Validation/Error Message */}
          {bannerError && (
            <div className="mt-2.5 flex items-center gap-1.5 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl">
              <AlertCircle size={14} className="flex-shrink-0" />
              <span>{bannerError}</span>
            </div>
          )}
        </div>

        {/* Eligibility */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/75">Eligibility</label>
          <textarea
            name="eligibility"
            placeholder="e.g. Undergraduate, Postgraduate, Engineering Students, School Students..."
            value={formData.eligibility}
            onChange={handleChange}
            rows={2}
            className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
          />
        </div>

        {/* Rules & Guidelines */}
        <div>
          <label className="mb-2 block text-sm font-medium text-white/75">Rules & Guidelines</label>
          <textarea
            name="rulesAndGuidelines"
            placeholder="List the rules, judging criteria, code of conduct..."
            value={formData.rulesAndGuidelines}
            onChange={handleChange}
            rows={5}
            className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
          />
        </div>

        {/* Team Size */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">Team Size Min</label>
            <input
              name="teamSizeMin"
              type="number"
              min={1}
              value={formData.teamSizeMin}
              onChange={(e) => setFormData((prev) => ({ ...prev, teamSizeMin: Number(e.target.value) }))}
              className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white/75">
              Team Size Max <span className="text-xs text-white/30">(set to 1 for solo)</span>
            </label>
            <input
              name="teamSizeMax"
              type="number"
              min={1}
              value={formData.teamSizeMax}
              onChange={(e) => setFormData((prev) => ({ ...prev, teamSizeMax: Number(e.target.value) }))}
              className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10"
            />
          </div>
        </div>

        {/* Our Hackathon only fields */}
        {isOurHackathon && (
          <>
            <div>
              <label className="mb-2 block text-sm font-medium text-white/75">Rewards / Prize Pool</label>
              <input
                name="rewards"
                placeholder="e.g. ₹1,00,000 total prize pool"
                value={formData.rewards}
                onChange={handleChange}
                className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-white/75">
                Problem Statement <span className="text-xs text-white/30">(visible only after registration)</span>
              </label>
              <textarea
                name="problemStatement"
                placeholder="Describe the problem participants need to solve..."
                value={formData.problemStatement}
                onChange={handleChange}
                rows={5}
                className="w-full rounded-2xl bg-[rgb(10,11,14)] p-3 text-white outline-none ring-1 ring-white/10 placeholder:text-white/35"
              />
            </div>

            <div className="rounded-2xl bg-[rgb(10,11,14)] p-4 ring-1 ring-white/10 space-y-4">
              <p className="text-sm font-medium text-white/75">
                Solution Reveal <span className="text-xs text-white/30">(shown to a user only after they submit their solution)</span>
              </p>
              <div>
                <label className="mb-2 block text-xs text-white/60">Write-up</label>
                <textarea
                  name="solutionReveal"
                  placeholder="Explain the official solution / approach..."
                  value={formData.solutionReveal}
                  onChange={handleChange}
                  rows={4}
                  className="w-full rounded-2xl bg-[rgb(19,20,27)] p-3 text-white outline-none ring-1 ring-white/8 placeholder:text-white/25"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs text-white/60">Reference Link</label>
                <input
                  name="solutionRevealLink"
                  placeholder="https://github.com/... (winning solution repo, etc.)"
                  value={formData.solutionRevealLink}
                  onChange={handleChange}
                  className="w-full rounded-2xl bg-[rgb(19,20,27)] p-3 text-white outline-none ring-1 ring-white/8 placeholder:text-white/25"
                />
              </div>
            </div>
          </>
        )}

        {/* Registration Open Toggle */}
        <div className="flex items-center justify-between rounded-2xl bg-[rgb(10,11,14)] px-4 py-3 ring-1 ring-white/10">
          <div>
            <p className="text-sm font-medium text-white/75">Registration Open</p>
            <p className="text-xs text-white/35">Toggle whether users can register now</p>
          </div>
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, registrationOpen: !prev.registrationOpen }))}
            className={`relative h-6 w-11 rounded-full transition-colors ${formData.registrationOpen ? 'bg-[rgb(241,90,34)]' : 'bg-white/15'}`}
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${formData.registrationOpen ? 'translate-x-5' : 'translate-x-0.5'}`} />
          </button>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-2 pb-10">
          <button
            onClick={onCancel}
            disabled={loading || uploadingBanner}
            className="rounded-2xl bg-gray-700 px-5 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-60 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading || uploadingBanner}
            className="flex items-center gap-2 rounded-2xl bg-[rgb(241,90,34)] px-5 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-60 transition hover:bg-[rgb(241,90,34)]/85 cursor-pointer font-semibold text-sm"
          >
            {uploadingBanner ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Uploading Banner...
              </>
            ) : loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Saving...
              </>
            ) : isEdit ? (
              'Save Changes'
            ) : (
              'Create Event'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}