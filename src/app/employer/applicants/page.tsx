'use client'

import React, { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import {
  Loader2,
  Download,
  FileText,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  MessageSquare,
  ArrowLeft,
  Eye,
} from 'lucide-react'
import {
  getApplicants,
  updateApplicantStatus,
  addApplicantNotes,
  getJobsList,
} from '@/apis/job'


const statusColors: Record<string, { bg: string; text: string; icon: any }> = {
  applied: {
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    icon: Clock,
  },
  reviewed: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
    icon: Eye,
  },
  shortlisted: {
    bg: 'bg-green-100',
    text: 'text-green-700',
    icon: CheckCircle,
  },
  rejected: {
    bg: 'bg-red-100',
    text: 'text-red-700',
    icon: AlertCircle,
  },
  hired: {
    bg: 'bg-emerald-100',
    text: 'text-emerald-700',
    icon: CheckCircle,
  },
}

export default function ApplicantsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const jobId = searchParams.get('job')

  const [applicants, setApplicants] = useState<any[]>([])
  const [jobs, setJobs] = useState<any[]>([])
  const [selectedJob, setSelectedJob] = useState<string | null>(jobId)
  const [loading, setLoading] = useState(false)
  const [jobsLoading, setJobsLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null)
  const [showNoteModal, setShowNoteModal] = useState(false)
  const [noteText, setNoteText] = useState('')

  // Load jobs
  useEffect(() => {
    const loadJobs = async () => {
      try {
        setJobsLoading(true)
        console.log('📋 Loading jobs for applicants...')
        const response = await getJobsList({ page_size: 100 })
        console.log('Jobs response:', response)

        if (response.success) {
          const jobsList = response.data?.items || response.data || []
          console.log('✅ Loaded jobs:', jobsList.length)
          setJobs(jobsList)

          if (jobsList.length === 0) {
            toast.info('No jobs found. Create one first.')
          }
        } else {
          console.error('❌ Failed to load jobs:', response)
          toast.error('Failed to fetch jobs')
        }
      } catch (error) {
        console.error('❌ Error loading jobs:', error)
        toast.error('Error loading jobs')
        setJobs([])
      } finally {
        setJobsLoading(false)
      }
    }
    loadJobs()
  }, [])

  // Load applicants when job is selected
  useEffect(() => {
    const loadApplicants = async () => {
      if (!selectedJob) {
        setApplicants([])
        return
      }

      try {
        setLoading(true)
        console.log('👥 Loading applicants for job:', selectedJob)
        const response = await getApplicants({ job: parseInt(selectedJob) })
        console.log('Applicants response:', response)

        if (response.success) {
          const applicantsList = response.data?.items || response.data || []
          console.log('✅ Loaded applicants:', applicantsList.length)
          setApplicants(applicantsList)

          if (applicantsList.length === 0) {
            toast.info('No applicants for this job yet')
          }
        } else {
          console.error('❌ Failed to load applicants:', response)
          toast.error('Failed to load applicants')
          setApplicants([])
        }
      } catch (error) {
        console.error('❌ Error loading applicants:', error)
        toast.error('Error loading applicants')
      } finally {
        setLoading(false)
      }
    }

    loadApplicants()
  }, [selectedJob])

  const handleStatusChange = async (
    applicantId: string,
    newStatus: string
  ) => {
    try {
      setUpdating(applicantId)
      console.log('🔄 Updating applicant status:', { applicantId, newStatus })
      const response = await updateApplicantStatus(
        applicantId,
        newStatus as 'applied' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired'
      )
      console.log('Status update response:', response)

      if (response.success) {
        setApplicants(
          applicants.map((a) =>
            a.id === applicantId ? { ...a, status: newStatus } : a
          )
        )
        toast.success(`✅ Status updated to ${newStatus}`)
      } else {
        console.error('❌ Status update failed:', response)
        toast.error('Failed to update status')
      }
    } catch (error) {
      console.error('❌ Error updating status:', error)
      toast.error('Error updating status')
    } finally {
      setUpdating(null)
    }
  }

  const handleAddNote = async () => {
    if (!selectedApplicant || !noteText.trim()) {
      toast.error('Please enter a note')
      return
    }

    try {
      setUpdating(selectedApplicant.id)
      console.log('📝 Adding note for applicant:', { applicantId: selectedApplicant.id, noteText })
      const response = await addApplicantNotes(selectedApplicant.id, noteText)
      console.log('Note response:', response)

      if (response.success) {
        setApplicants(
          applicants.map((a) =>
            a.id === selectedApplicant.id
              ? { ...a, employer_notes: noteText }
              : a
          )
        )
        toast.success('✅ Note added successfully')
        setShowNoteModal(false)
        setNoteText('')
        setSelectedApplicant(null)
      } else {
        console.error('❌ Note update failed:', response)
        toast.error('Failed to add note')
      }
    } catch (error) {
      console.error('❌ Error adding note:', error)
      toast.error('Error adding note')
    } finally {
      setUpdating(null)
    }
  }

  const currentJob = jobs.find((j) => String(j.id) === selectedJob)


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.push('/employer/jobs')}
            className="p-2 hover:bg-white rounded-lg transition-colors"
          >
            <ArrowLeft size={24} className="text-indigo-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Applicants</h1>
            {currentJob && (
              <p className="text-gray-600">
                For job: <span className="font-semibold">{currentJob.title}</span>
              </p>
            )}
          </div>
        </div>

        {/* Job Selector */}
        <Card className="bg-white rounded-2xl border-0 shadow-md mb-6">
          <CardContent className="p-6">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Select Job to View Applicants
            </label>
            {jobsLoading ? (
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg border border-gray-300">
                <Loader2 size={16} className="animate-spin text-indigo-600" />
                <span className="text-gray-600">Loading jobs...</span>
              </div>
            ) : (
              <select
                value={selectedJob || ''}
                onChange={(e) => setSelectedJob(e.target.value)}
                className="w-full h-11 px-4 border border-gray-300 rounded-lg bg-white"
              >
                <option value="">-- Select a Job --</option>
                {jobs.length > 0 ? (
                  jobs.map((job) => (
                    <option key={job.id} value={String(job.id)}>
                      {job.title} ({job.applicantCount || 0} applicants)
                    </option>
                  ))
                ) : (
                  <option disabled>No jobs available</option>
                )}
              </select>
            )}
            {!jobsLoading && jobs.length === 0 && (
              <p className="text-sm text-orange-600 mt-2">⚠️ No jobs found. Create a job first in My Jobs.</p>
            )}
          </CardContent>
        </Card>

        {/* Applicants List */}
        {selectedJob ? (
          loading ? (
            <div className="text-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
              <p className="text-gray-600">Loading applicants...</p>
            </div>
          ) : applicants.length === 0 ? (
            <Card className="bg-white rounded-2xl border-0">
              <CardContent className="p-12 text-center">
                <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No applicants yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {applicants.map((applicant) => {
                const StatusIcon =
                  statusColors[applicant.status]?.icon || Clock
                return (
                  <Card
                    key={applicant.id}
                    className="bg-white rounded-2xl border-0 shadow-md hover:shadow-lg transition-shadow"
                  >
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                        {/* Left - Applicant Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-bold text-gray-900">
                            {applicant.candidate_name || 'Anonymous'}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Email: {applicant.candidate_email || 'N/A'}
                          </p>
                          <p className="text-sm text-gray-600">
                            Applied: {new Date(applicant.created_at).toLocaleDateString()}
                          </p>

                          {/* Status Badge */}
                          <div className="mt-3">
                            <span
                              className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${statusColors[applicant.status]?.bg} ${statusColors[applicant.status]?.text}`}
                            >
                              <StatusIcon size={14} />
                              {applicant.status?.toUpperCase()}
                            </span>
                          </div>

                          {/* Notes */}
                          {applicant.employer_notes && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                              <p className="text-xs font-bold text-blue-700 mb-1">
                                Notes:
                              </p>
                              <p className="text-sm text-gray-700">
                                {applicant.employer_notes}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Right - Actions */}
                        <div className="flex flex-col gap-2 w-full md:w-auto">
                          {/* Resume Button */}
                          {applicant.resume && (
                            <a
                              href={applicant.resume}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 font-semibold text-sm transition-colors"
                            >
                              <FileText size={16} /> View Resume
                            </a>
                          )}

                          {/* Status Dropdown */}
                          <select
                            value={applicant.status || 'applied'}
                            onChange={(e) =>
                              handleStatusChange(applicant.id, e.target.value)
                            }
                            disabled={updating === applicant.id}
                            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white font-semibold disabled:opacity-50"
                          >
                            <option value="applied">Applied</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="hired">Hired</option>
                            <option value="rejected">Rejected</option>
                          </select>

                          {/* Add Note Button */}
                          <Button
                            onClick={() => {
                              setSelectedApplicant(applicant)
                              setNoteText(applicant.employer_notes || '')
                              setShowNoteModal(true)
                            }}
                            variant="outline"
                            className="rounded-lg text-sm"
                          >
                            <MessageSquare size={14} className="mr-2" /> Note
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )
        ) : (
          <Card className="bg-white rounded-2xl border-0">
            <CardContent className="p-12 text-center">
              <p className="text-gray-600">Select a job to view applicants</p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Notes Modal */}
      {showNoteModal && selectedApplicant && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md rounded-2xl border-0">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold mb-4">
                Add Note for {selectedApplicant.candidate_name}
              </h2>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Enter your notes..."
                rows={5}
                className="w-full p-3 border border-gray-300 rounded-lg mb-4"
              />
              <div className="flex gap-3">
                <Button
                  onClick={() => setShowNoteModal(false)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddNote}
                  disabled={updating === selectedApplicant.id}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {updating === selectedApplicant.id ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    'Save Note'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}