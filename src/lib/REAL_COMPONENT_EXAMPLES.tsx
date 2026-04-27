// 🎯 Real React Component Examples - Copy & Paste Ready!
// src/lib/REAL_COMPONENT_EXAMPLES.tsx

import { useEffect, useState } from 'react'
import { jobsApi } from '@/lib/api/jobs-employer'
import { applicantsApi } from '@/lib/api/applicants'
import { companyApi } from '@/lib/api/company'
import { dashboardApi } from '@/lib/api/dashboard'
import { notificationsApi } from '@/lib/api/notifications'
import { toast } from 'sonner'

/**
 * EXAMPLE 1: Jobs List Component (for /employer/jobs/)
 * Shows all jobs with real data from backend
 */
export function JobsListComponent() {
    const [jobs, setJobs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [filters, setFilters] = useState({ status: 'published' })

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true)
                const response = await jobsApi.getAll({
                    ...filters,
                    page: currentPage,
                    limit: 10,
                })

                if (response.success) {
                    setJobs(response.data.items)
                    setTotalPages(response.data.pages)
                } else {
                    setError(response.message || 'Failed to fetch jobs')
                    toast.error('Failed to fetch jobs')
                }
            } catch (err: any) {
                const errorMsg = err.response?.data?.message || 'Failed to fetch jobs'
                setError(errorMsg)
                toast.error(errorMsg)
            } finally {
                setLoading(false)
            }
        }

        fetchJobs()
    }, [currentPage, filters])

    if (loading) return <div className="flex justify-center items-center h-40">Loading jobs...</div>
    if (error) return <div className="text-red-500">Error: {error}</div>

    return (
        <div>
            <div className="mb-4 flex gap-2">
                <select
                    value={filters.status}
                    onChange={(e) => {
                        setFilters({ status: e.target.value })
                        setCurrentPage(1)
                    }}
                    className="border rounded px-3 py-2"
                >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="paused">Paused</option>
                    <option value="expired">Expired</option>
                </select>
            </div>

            <div className="grid gap-4">
                {jobs.map((job) => (
                    <div key={job.id} className="border rounded-lg p-4">
                        <h3 className="text-lg font-bold">{job.title}</h3>
                        <p className="text-gray-600">{job.location}</p>
                        <div className="mt-2 flex justify-between items-center">
                            <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded">
                                {job.status}
                            </span>
                            <span className="text-sm">{job.applicant_count} applicants</span>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-4 flex justify-center gap-2">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`px-3 py-1 rounded ${currentPage === page ? 'bg-blue-500 text-white' : 'border'
                            }`}
                    >
                        {page}
                    </button>
                ))}
            </div>
        </div>
    )
}

/**
 * EXAMPLE 2: Create Job Form Component
 */
export function CreateJobComponent() {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        responsibilities: '',
        requirements: '',
        nice_to_have: '',
        job_type: 'full-time',
        work_mode: 'remote',
        location: '',
        salary_min: 0,
        salary_max: 0,
        currency: 'USD',
        show_salary: true,
        openings: 1,
    })

    const handleChange = (e: any) => {
        const { name, value, type, checked } = e.target
        setFormData((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            setLoading(true)
            const response = await jobsApi.create(formData)

            if (response.success) {
                toast.success('Job created successfully!')
                // Reset form
                setFormData({
                    title: '',
                    description: '',
                    responsibilities: '',
                    requirements: '',
                    nice_to_have: '',
                    job_type: 'full-time',
                    work_mode: 'remote',
                    location: '',
                    salary_min: 0,
                    salary_max: 0,
                    currency: 'USD',
                    show_salary: true,
                    openings: 1,
                })
                // Navigate to job detail or jobs list
                // window.location.href = `/employer/jobs/${response.data.job.id}`
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create job')
        } finally {
            setLoading(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
            <div className="mb-4">
                <label className="block font-semibold mb-2">Job Title</label>
                <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                    className="w-full border rounded px-3 py-2"
                    placeholder="e.g., Senior Frontend Engineer"
                />
            </div>

            <div className="mb-4">
                <label className="block font-semibold mb-2">Description</label>
                <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    className="w-full border rounded px-3 py-2 h-32"
                    placeholder="Full job description..."
                />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block font-semibold mb-2">Job Type</label>
                    <select
                        name="job_type"
                        value={formData.job_type}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                    >
                        <option value="full-time">Full Time</option>
                        <option value="part-time">Part Time</option>
                        <option value="contract">Contract</option>
                        <option value="internship">Internship</option>
                    </select>
                </div>

                <div>
                    <label className="block font-semibold mb-2">Work Mode</label>
                    <select
                        name="work_mode"
                        value={formData.work_mode}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                    >
                        <option value="remote">Remote</option>
                        <option value="on-site">On-site</option>
                        <option value="hybrid">Hybrid</option>
                    </select>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                    <label className="block font-semibold mb-2">Min Salary</label>
                    <input
                        type="number"
                        name="salary_min"
                        value={formData.salary_min}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                    />
                </div>

                <div>
                    <label className="block font-semibold mb-2">Max Salary</label>
                    <input
                        type="number"
                        name="salary_max"
                        value={formData.salary_max}
                        onChange={handleChange}
                        className="w-full border rounded px-3 py-2"
                    />
                </div>
            </div>

            <div className="mt-4">
                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        name="show_salary"
                        checked={formData.show_salary}
                        onChange={handleChange}
                    />
                    <span>Show salary in listing</span>
                </label>
            </div>

            <button
                type="submit"
                disabled={loading}
                className="mt-6 w-full bg-blue-500 text-white px-4 py-2 rounded font-semibold"
            >
                {loading ? 'Creating...' : 'Create Job'}
            </button>
        </form>
    )
}

/**
 * EXAMPLE 3: Applicants List Component
 */
export function ApplicantsListComponent({ jobId }: { jobId?: string }) {
    const [applicants, setApplicants] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [selectedApplicant, setSelectedApplicant] = useState<string | null>(null)

    useEffect(() => {
        const fetchApplicants = async () => {
            try {
                setLoading(true)
                const response = jobId
                    ? await applicantsApi.getByJobId(jobId, { status: 'new' })
                    : await applicantsApi.getAll({ status: 'new' })

                if (response.success) {
                    setApplicants(response.data.items)
                } else {
                    setError(response.message)
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to fetch applicants')
            } finally {
                setLoading(false)
            }
        }

        fetchApplicants()
    }, [jobId])

    const handleStatusChange = async (applicantId: string, newStatus: string) => {
        try {
            const response = await applicantsApi.updateStatus(applicantId, newStatus)

            if (response.success) {
                toast.success('Status updated!')
                // Update local state
                setApplicants((prev) =>
                    prev.map((app) =>
                        app.id === applicantId ? { ...app, status: newStatus } : app
                    )
                )
            }
        } catch (error: any) {
            toast.error('Failed to update status')
        }
    }

    if (loading) return <div>Loading applicants...</div>
    if (error) return <div className="text-red-500">Error: {error}</div>

    return (
        <div className="space-y-4">
            {applicants.map((applicant) => (
                <div key={applicant.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                        <div>
                            <h4 className="font-bold">{applicant.full_name}</h4>
                            <p className="text-gray-600">{applicant.email}</p>
                            <p className="text-sm text-gray-500">Applied: {applicant.created_at}</p>
                        </div>

                        <select
                            value={applicant.status}
                            onChange={(e) => handleStatusChange(applicant.id, e.target.value)}
                            className="border rounded px-3 py-2"
                        >
                            <option value="new">New</option>
                            <option value="under-review">Under Review</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="interview-scheduled">Interview Scheduled</option>
                            <option value="offered">Offered</option>
                            <option value="hired">Hired</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    {applicant.employer_notes && (
                        <div className="mt-3 bg-yellow-50 border-l-4 border-yellow-400 p-3">
                            <p className="text-sm text-yellow-800">Notes: {applicant.employer_notes}</p>
                        </div>
                    )}

                    <button
                        onClick={() => setSelectedApplicant(applicant.id)}
                        className="mt-2 text-blue-500 text-sm font-semibold"
                    >
                        View Details & Add Notes
                    </button>
                </div>
            ))}
        </div>
    )
}

/**
 * EXAMPLE 4: Company Profile Component
 */
export function CompanyProfileComponent() {
    const [company, setCompany] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [editing, setEditing] = useState(false)
    const [formData, setFormData] = useState<any>(null)

    useEffect(() => {
        const fetchCompany = async () => {
            try {
                const response = await companyApi.get()
                if (response.success) {
                    setCompany(response.data.company)
                    setFormData(response.data.company)
                }
            } catch (error) {
                toast.error('Failed to fetch company profile')
            } finally {
                setLoading(false)
            }
        }

        fetchCompany()
    }, [])

    const handleSave = async () => {
        try {
            const response = await companyApi.updateMyCompany(formData)
            if (response.success) {
                setCompany(response.data.company)
                setEditing(false)
                toast.success('Company profile updated!')
            }
        } catch (error: any) {
            toast.error('Failed to update profile')
        }
    }

    const handleLogoUpload = async (file: File) => {
        try {
            const response = await companyApi.uploadLogo(file)
            if (response.success) {
                setCompany((prev: any) => ({
                    ...prev,
                    logo: response.data.logo_url,
                }))
                toast.success('Logo uploaded!')
            }
        } catch (error: any) {
            toast.error('Failed to upload logo')
        }
    }

    if (loading) return <div>Loading profile...</div>

    return (
        <div className="max-w-2xl mx-auto">
            {!editing ? (
                <div>
                    <button
                        onClick={() => setEditing(true)}
                        className="mb-4 bg-blue-500 text-white px-4 py-2 rounded"
                    >
                        Edit Profile
                    </button>

                    <div className="border rounded-lg p-6">
                        <h2 className="text-2xl font-bold mb-4">{company?.name}</h2>
                        <p className="text-gray-600">{company?.about}</p>

                        <div className="mt-6 grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">Industry</p>
                                <p className="font-semibold">{company?.industry}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Phone</p>
                                <p className="font-semibold">{company?.phone}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Location</p>
                                <p className="font-semibold">{company?.location}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Website</p>
                                <p className="font-semibold">{company?.website}</p>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                <div>
                    <div className="mb-4">
                        <label className="block font-semibold mb-2">Company Name</label>
                        <input
                            type="text"
                            value={formData?.name || ''}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block font-semibold mb-2">About</label>
                        <textarea
                            value={formData?.about || ''}
                            onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                            className="w-full border rounded px-3 py-2 h-32"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block font-semibold mb-2">Logo</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                                const file = e.target.files?.[0]
                                if (file) handleLogoUpload(file)
                            }}
                            className="w-full border rounded px-3 py-2"
                        />
                    </div>

                    <div className="flex gap-2">
                        <button
                            onClick={handleSave}
                            className="bg-green-500 text-white px-4 py-2 rounded"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => setEditing(false)}
                            className="bg-gray-500 text-white px-4 py-2 rounded"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

/**
 * EXAMPLE 5: Dashboard Component
 */
export function DashboardComponent() {
    const [stats, setStats] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const response = await dashboardApi.getStats()
                if (response.success) {
                    setStats(response.data)
                }
            } catch (error) {
                toast.error('Failed to fetch stats')
            } finally {
                setLoading(false)
            }
        }

        fetchStats()
    }, [])

    if (loading) return <div>Loading dashboard...</div>

    return (
        <div className="grid grid-cols-4 gap-4">
            <div className="bg-blue-50 border rounded p-4">
                <p className="text-gray-600 text-sm">Total Jobs</p>
                <p className="text-3xl font-bold">{stats?.total_jobs || 0}</p>
            </div>

            <div className="bg-green-50 border rounded p-4">
                <p className="text-gray-600 text-sm">Total Applicants</p>
                <p className="text-3xl font-bold">{stats?.total_applicants || 0}</p>
            </div>

            <div className="bg-yellow-50 border rounded p-4">
                <p className="text-gray-600 text-sm">New Applications</p>
                <p className="text-3xl font-bold">{stats?.new_applications || 0}</p>
            </div>

            <div className="bg-purple-50 border rounded p-4">
                <p className="text-gray-600 text-sm">Interviews</p>
                <p className="text-3xl font-bold">{stats?.interviews_scheduled || 0}</p>
            </div>
        </div>
    )
}

/**
 * EXAMPLE 6: Notifications Component
 */
export function NotificationsComponent() {
    const [notifications, setNotifications] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchNotifications = async () => {
            try {
                const response = await notificationsApi.getAll({ is_read: false, limit: 10 })
                if (response.success) {
                    setNotifications(response.data.items)
                }
            } catch (error) {
                console.error('Failed to fetch notifications')
            } finally {
                setLoading(false)
            }
        }

        fetchNotifications()
    }, [])

    const handleMarkAsRead = async (id: string) => {
        try {
            await notificationsApi.markAsRead(id)
            setNotifications((prev) => prev.filter((n) => n.id !== id))
        } catch (error) {
            toast.error('Failed to mark as read')
        }
    }

    if (loading) return <div>Loading...</div>

    return (
        <div className="space-y-2">
            {notifications.length === 0 ? (
                <p className="text-gray-500">No unread notifications</p>
            ) : (
                notifications.map((notif) => (
                    <div key={notif.id} className="border rounded p-3 flex justify-between items-start">
                        <div>
                            <p className="font-semibold">{notif.message}</p>
                            <p className="text-sm text-gray-600">{notif.text}</p>
                        </div>
                        <button
                            onClick={() => handleMarkAsRead(notif.id)}
                            className="text-blue-500 text-sm"
                        >
                            Mark as read
                        </button>
                    </div>
                ))
            )}
        </div>
    )
}

/**
 * EXAMPLE 7: Custom Hook for API Calls
 * Use this pattern in your components for cleaner code
 */
export function useJobsList(page: number = 1) {
    const [jobs, setJobs] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [totalPages, setTotalPages] = useState(1)

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true)
                const response = await jobsApi.getAll({ page, limit: 10 })
                if (response.success) {
                    setJobs(response.data.items)
                    setTotalPages(response.data.pages)
                }
            } catch (err: any) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchJobs()
    }, [page])

    return { jobs, loading, error, totalPages }
}

// Usage: const { jobs, loading, error } = useJobsList(currentPage)
