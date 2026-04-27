'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Plus, MapPin, Eye, Users, Filter, Loader2, AlertCircle, Trash2, Pause, Play, X, Edit } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { getJobsList, deleteJob, pauseJob, publishJob } from '@/apis/job'
import type { Job } from '@/lib/types/job-employer'

const statusBadgeColors: Record<string, { bg: string; text: string }> = {
  'published': { bg: 'bg-green-100', text: 'text-green-700' },
  'draft': { bg: 'bg-gray-100', text: 'text-gray-700' },
  'paused': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  'expired': { bg: 'bg-red-100', text: 'text-red-700' },
}

export default function JobsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all')
  const [jobType, setJobType] = useState(searchParams.get('jobType') || 'all')
  const [sort, setSort] = useState(searchParams.get('sort') || '-created_at')
  const [currentPage, setCurrentPage] = useState(Number(searchParams.get('page')) || 1)
  const [totalJobs, setTotalJobs] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [toggling, setToggling] = useState<string | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [selectedJob, setSelectedJob] = useState<any | null>(null)
  const [showModal, setShowModal] = useState(false)

  const limit = 10
  const [loadOnce, setLoadOnce] = useState(false)

  // Load jobs function (NO dependencies to avoid infinite loop)
  const fetchJobs = async () => {
    try {
      setLoading(true)
      setError(null)

      const filters: any = {
        page: currentPage,
        page_size: limit,
        ordering: sort,
      }

      if (statusFilter !== 'all') filters.status = statusFilter
      if (jobType !== 'all') filters.job_type = jobType.toLowerCase()
      if (search) filters.search = search

      const response = await getJobsList(filters)

      if (response.success) {
        setJobs(response.data.items || [])
        setTotalJobs(response.data.pagination?.count || 0)
        setTotalPages(response.data.pagination?.total_pages || 1)
      } else {
        setError(response.message || 'Failed to load jobs')
        toast.error(response.message || 'Failed to load jobs')
      }
    } catch (err: any) {
      console.error('❌ Failed to load jobs:', err?.message)
      setError(err?.message || 'Failed to load jobs')
      toast.error(err?.message || 'Failed to load jobs')
    } finally {
      setLoading(false)
    }
  }


  // Load jobs ONLY on first mount (one time)
  useEffect(() => {
    setLoadOnce(true);
    fetchJobs();
  }, []);

  // Reload jobs when filters change
  useEffect(() => {
    if (loadOnce) {
      fetchJobs();
    }
  }, [currentPage, statusFilter, jobType, sort, search]);

  const handleDeleteJob = async (id: string | number) => {
    if (!confirm('Are you sure you want to delete this job? This action cannot be undone.')) return

    try {
      setDeleting(String(id))
      const response = await deleteJob(id)
      if (response.success) {
        setJobs(jobs.filter(j => j.id !== id))
        toast.success('✅ Job deleted successfully')
      } else {
        toast.error(response.message || 'Failed to delete job')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete job')
    } finally {
      setDeleting(null)
    }
  }

  const handleToggleStatus = async (job: any) => {
    try {
      setToggling(String(job.id))
      let response

      if (job.status === 'published') {
        response = await pauseJob(job.id)
      } else if (job.status === 'draft') {
        response = await publishJob(job.id)
      } else {
        response = await publishJob(job.id)
      }

      if (response.success) {
        const newStatus = job.status === 'published' ? 'paused' : 'published'
        setJobs(jobs.map(j => j.id === job.id ? { ...j, status: newStatus } : j))
        toast.success(`✅ Job ${newStatus === 'published' ? 'published' : 'paused'}`)
      } else {
        toast.error(response.message || 'Failed to update job status')
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update job status')
    } finally {
      setToggling(null)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 0) return 'Today'
    if (diffDays === 1) return 'Yesterday'
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString()
  }

  const formatFullDateTime = (dateString: string) => {
    const date = new Date(dateString)
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }
    return date.toLocaleDateString('en-IN', options)
  }

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title.trim() || !formData.location.trim()) {
      toast.error('Please fill in all required fields')
      return
    }

    try {
      setFormSubmitting(true)
      // Mock: Add job to list
      const newJob: Job = {
        id: String(Date.now()),
        title: formData.title,
        location: formData.location,
        job_type: formData.jobType,
        salary_min: formData.salary ? parseInt(formData.salary) : undefined,
        description: formData.description,
        status: 'published',
        published_date: new Date().toISOString(),
        applications_count: 0,
        views_count: 0,
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      }

      setJobs([newJob, ...jobs])
      setTotalJobs(totalJobs + 1)

      // Reset form
      setFormData({
        title: '',
        location: '',
        jobType: 'Full-time',
        description: '',
        salary: ''
      })
      setShowForm(false)
      toast.success('Job posted successfully!')
    } catch (err) {
      toast.error('Failed to post job')
      console.error(err)
    } finally {
      setFormSubmitting(false)
    }
  }

  if (error && !jobs.length) {
    return (
      <div className="p-4 md:p-8 max-w-6xl mx-auto">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-8 flex items-center gap-4">
            <AlertCircle className="w-6 h-6 text-red-600 shrink-0" />
            <div className="flex-1">
              <h3 className="font-bold text-red-900">{error}</h3>
              <p className="text-red-700 text-sm mt-1">Please try again or contact support</p>
            </div>
            <Button onClick={fetchJobs} variant="outline" className="text-indigo-600 hover:bg-indigo-50">Retry</Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8 max-w-7xl mx-auto animate-in fade-in duration-700 min-w-0">

      {/* JOB POSTING FORM */}
      {showForm && (
        <Card className="bg-indigo-50 border-indigo-200 rounded-2xl">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-900">Post a New Job</h2>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-gray-700">
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handlePostJob} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Job Title *</label>
                  <Input
                    placeholder="e.g., Senior Frontend Engineer"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="rounded-xl bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Location *</label>
                  <Input
                    placeholder="e.g., San Francisco, CA"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="rounded-xl bg-white"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Job Type</label>
                  <select
                    value={formData.jobType}
                    onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-300 bg-white text-gray-900"
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Internship</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Salary (Optional)</label>
                  <Input
                    placeholder="e.g., 80000"
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="rounded-xl bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Description (Optional)</label>
                <Textarea
                  placeholder="Brief job description..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="rounded-xl bg-white h-24"
                />
              </div>

              <div className="flex gap-3">
                <Button
                  type="submit"
                  disabled={formSubmitting}
                  className="bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl px-6"
                >
                  {formSubmitting ? <Loader2 size={18} className="animate-spin" /> : 'Post Job'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowForm(false)}
                  className="rounded-xl"
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* PAGE HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6">
        <div className="min-w-0">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 tracking-tight leading-tight truncate">
            My Jobs
          </h1>
          <p className="text-gray-500 font-medium mt-1 text-sm md:text-base">
            {totalJobs} job{totalJobs !== 1 ? 's' : ''} · {Math.max(0, jobs.filter(j => j.status === 'published').length)} published
          </p>
        </div>
        <Button
          onClick={() => setShowForm(!showForm)}
          className="bg-indigo-600 text-white hover:bg-indigo-700 rounded-2xl h-12 md:h-14 px-8 font-black w-full md:w-auto shrink-0"
        >
          <Plus size={20} className="mr-2" /> Post New Job
        </Button>
      </div>

      {/* FILTERS */}
      <Card className="bg-indigo-50 border-indigo-200 rounded-2xl">
        <CardContent className="p-6 space-y-4">
          <div className="flex items-center gap-2 text-gray-700 font-semibold mb-4">
            <Filter size={18} /> Filters
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600 uppercase">Search</label>
              <Input
                placeholder="Title, location..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
                className="rounded-xl h-10 text-sm bg-white border-gray-200 text-gray-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600 uppercase">Status</label>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm bg-white text-gray-900"
              >
                <option value="all">All</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="paused">Paused</option>
                <option value="expired">Expired</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600 uppercase">Type</label>
              <select
                value={jobType}
                onChange={(e) => {
                  setJobType(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm bg-white text-gray-900"
              >
                <option value="all">All</option>
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
                <option value="freelance">Freelance</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-600 uppercase">Sort</label>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value)
                  setCurrentPage(1)
                }}
                className="w-full h-10 px-3 rounded-xl border border-gray-200 text-sm bg-white text-gray-900"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="most-applicants">Most Applicants</option>
                <option value="fewest-applicants">Fewest Applicants</option>
              </select>
            </div>

            <div className="flex items-end pt-6">
              <Button
                onClick={() => {
                  setSearch('')
                  setStatus('all')
                  setJobType('all')
                  setSort('newest')
                  setCurrentPage(1)
                }}
                variant="outline"
                className="w-full h-10 text-sm"
              >
                Clear Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* JOBS LIST */}
      {loading ? (
        <div className="text-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-2" />
          <p className="text-gray-500 font-medium">Loading jobs...</p>
        </div>
      ) : jobs.length === 0 ? (
        <Card className="bg-white border-gray-200 rounded-2xl">
          <CardContent className="p-12 text-center">
            <div className="text-gray-400 mb-4">
              <Users size={48} className="mx-auto opacity-50" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">No jobs found</h3>
            <p className="text-gray-500 text-sm max-w-sm mx-auto mb-6">
              Try adjusting your filters or post your first job
            </p>
            <Link href="/employer/jobs/new">
              <Button className="bg-indigo-600 text-white hover:bg-indigo-700">
                Post a Job
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <Card key={job.id} className="rounded-2xl border-indigo-200 bg-indigo-50 overflow-hidden hover:shadow-lg hover:border-indigo-300 transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
                  <div className="flex-1 min-w-0 space-y-3">
                    <div className="flex items-center gap-3 flex-wrap">
                      <Link href={`/employer/jobs/${job.id}`}>
                        <h3 className="text-xl font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer transition-colors">
                          {job.title}
                        </h3>
                      </Link>
                      <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full tracking-tighter shrink-0 ${statusBadgeColors[job.status]?.bg} ${statusBadgeColors[job.status]?.text}`}>
                        {job.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-gray-500 font-semibold text-sm">
                      {job.location && (
                        <span className="flex items-center gap-1">
                          <MapPin size={16} className="text-indigo-600" /> {job.location}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Users size={16} className="text-indigo-600" /> {job.applicantCount} applications
                      </span>
                      <span className="text-xs text-gray-400">Posted {formatDate(job.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 flex-wrap md:flex-nowrap md:flex-col w-full md:w-auto shrink-0">
                    <Button
                      onClick={() => {
                        setSelectedJob(job)
                        setShowModal(true)
                      }}
                      variant="outline"
                      className="flex-1 md:flex-none rounded-xl h-10 border-indigo-300 text-indigo-600 hover:bg-indigo-50 text-sm font-semibold"
                    >
                      <Eye size={16} className="mr-2" /> View
                    </Button>

                    <Button
                      onClick={() => handleToggleStatus(job)}
                      disabled={toggling === job.id}
                      variant="outline"
                      className="flex-1 md:flex-none rounded-xl h-10 border-amber-300 text-amber-600 hover:bg-amber-50 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {toggling === job.id ? (
                        <Loader2 size={16} className="mr-2 animate-spin" />
                      ) : job.status === 'published' ? (
                        <>
                          <Pause size={16} className="mr-2" /> Pause
                        </>
                      ) : (
                        <>
                          <Play size={16} className="mr-2" /> Publish
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={() => handleDeleteJob(job.id)}
                      disabled={deleting === job.id}
                      variant="outline"
                      className="flex-1 md:flex-none rounded-xl h-10 border-red-300 text-red-600 hover:bg-red-50 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {deleting === job.id ? (
                        <Loader2 size={16} className="mr-2 animate-spin" />
                      ) : (
                        <>
                          <Trash2 size={16} className="mr-2" /> Delete
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                onClick={() => setCurrentPage(currentPage - 1)}
                disabled={currentPage === 1}
                variant="outline"
                className="rounded-lg bg-indigo-100 text-indigo-600 border-indigo-200 hover:bg-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </Button>

              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  const pageNum = Math.max(1, currentPage - 2) + i
                  if (pageNum > totalPages) return null
                  return (
                    <Button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      disabled={currentPage === pageNum}
                      variant="outline"
                      className='rounded-lg w-10 bg-indigo-100 text-indigo-600 border-indigo-200 hover:bg-indigo-200 disabled:bg-indigo-600 disabled:text-white disabled:cursor-default'
                    >
                      {pageNum}
                    </Button>
                  )
                })}
              </div>

              <Button
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                variant="outline"
                className="rounded-lg bg-indigo-100 text-indigo-600 border-indigo-200 hover:bg-indigo-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </Button>

              <span className="text-sm text-gray-500 ml-4">
                Page {currentPage} of {totalPages}
              </span>
            </div>
          )}
        </div>
      )}

      {/* JOB DETAIL MODAL */}
      {showModal && selectedJob && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => {
            setShowModal(false)
            setSelectedJob(null)
          }}
        >
          <div
            className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 flex justify-between items-center p-6 border-b bg-white">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedJob.title}</h2>
                <span className={`inline-block mt-2 text-xs font-bold px-3 py-1 rounded-full ${statusBadgeColors[selectedJob.status]?.bg}`}>
                  {selectedJob.status}
                </span>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-100 rounded transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Quick Info Section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {selectedJob.location && (
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-xs font-bold text-blue-600 uppercase mb-1">Location</p>
                    <p className="text-lg font-semibold text-gray-900">{selectedJob.location}</p>
                  </div>
                )}
                {selectedJob.job_type && (
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-xs font-bold text-purple-600 uppercase mb-1">Job Type</p>
                    <p className="text-lg font-semibold text-gray-900">{selectedJob.job_type}</p>
                  </div>
                )}
                <div className="bg-green-50 p-4 rounded-lg">
                  <p className="text-xs font-bold text-green-600 uppercase mb-1">Applications</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedJob.applicantCount || 0}</p>
                </div>
              </div>

              {/* Description Section */}
              {selectedJob.description && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">📝 Description</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedJob.description}</p>
                  </div>
                </div>
              )}

              {/* Qualifications Section */}
              {selectedJob.qualifications && (
                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-3">✅ Qualifications</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{selectedJob.qualifications}</p>
                  </div>
                </div>
              )}

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedJob.experience_level && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-600 mb-2">Experience Level</h3>
                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                      <p className="text-gray-900 font-semibold">{selectedJob.experience_level}</p>
                    </div>
                  </div>
                )}
                {selectedJob.salary_min && selectedJob.salary_max && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-600 mb-2">Salary Range</h3>
                    <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                      <p className="text-gray-900 font-semibold">
                        {selectedJob.currency || '$'}{selectedJob.salary_min.toLocaleString()} - {selectedJob.currency || '$'}{selectedJob.salary_max.toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Additional Info - Dates with Full Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {selectedJob.created_at && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-600 mb-2">📅 Posted On</h3>
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <p className="text-gray-900 font-semibold text-sm">{formatFullDateTime(selectedJob.created_at)}</p>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(selectedJob.created_at)}</p>
                    </div>
                  </div>
                )}
                {selectedJob.expires_at && (
                  <div>
                    <h3 className="text-sm font-bold text-gray-600 mb-2">⏳ Expires On</h3>
                    <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                      <p className="text-gray-900 font-semibold text-sm">{formatFullDateTime(selectedJob.expires_at)}</p>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(selectedJob.expires_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 flex gap-3 p-6 border-t bg-gray-50">
              <Button
                onClick={() => {
                  setShowModal(false)
                  router.push(`/employer/jobs/${selectedJob.id}/edit`)
                }}
                className="flex-1 h-10 font-semibold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Edit size={16} className="mr-2" /> Edit
              </Button>

              <Button
                onClick={() => {
                  handleToggleStatus(selectedJob)
                  setTimeout(() => setShowModal(false), 300)
                }}
                disabled={toggling === selectedJob.id}
                className={`flex-1 h-10 font-semibold rounded-lg ${selectedJob.status === 'published'
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
                  }`}
              >
                {toggling === selectedJob.id ? (
                  <Loader2 size={16} className="animate-spin inline mr-2" />
                ) : selectedJob.status === 'published' ? (
                  '⏸ Pause'
                ) : (
                  '▶ Publish'
                )}
              </Button>

              <Button
                onClick={() => {
                  handleDeleteJob(selectedJob.id)
                  setTimeout(() => setShowModal(false), 300)
                }}
                disabled={deleting === selectedJob.id}
                className="flex-1 h-10 font-semibold rounded-lg bg-red-600 hover:bg-red-700 text-white"
              >
                {deleting === selectedJob.id ? (
                  <Loader2 size={16} className="animate-spin inline mr-2" />
                ) : (
                  '🗑 Delete'
                )}
              </Button>

              <Button
                onClick={() => setShowModal(false)}
                variant="outline"
                className="flex-1 h-10 font-semibold rounded-lg"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}