'use client'

import { useState, useEffect } from 'react'
import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'
import { Briefcase, Plus, Loader2, AlertCircle, CheckCircle, Eye, Edit, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { jobsApi } from '@/lib/api/jobs-employer'
import { AccessDenied } from '@/components/AccessDenied'

interface Job {
    id: number
    title: string
    description: string
    location: string
    job_type: string
    experience_level: string
    salary_min?: number
    salary_max?: number
    status: string
    created_at: string
}

export default function RecruiterJobsPage() {
    const { role } = useUserRole()
    const router = useRouter()
    const [showForm, setShowForm] = useState(false)
    const [loading, setLoading] = useState(false)
    const [jobs, setJobs] = useState<Job[]>([])
    const [jobsLoading, setJobsLoading] = useState(true)

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        location: '',
        job_type: 'full-time',
        experience_level: 'mid-level',
        salary_min: '',
        salary_max: '',
        currency: 'USD',
        required_skills: '',
        status: 'draft'
    })

    const [error, setError] = useState<string | null>(null)

    // Access control
    if (role !== 'RECRUITER') {
        return <AccessDenied role={role} requiredRole="RECRUITER" message="Only recruiters can manage jobs" />
    }

    // Load jobs on mount
    useEffect(() => {
        loadJobs()
    }, [])

    const loadJobs = async () => {
        try {
            setJobsLoading(true)
            const data = await jobsApi.getAll({ limit: 50 })
            setJobs(data.results || data || [])
        } catch (err: any) {
            console.error('Failed to load jobs:', err)
            toast.error('Failed to load jobs')
        } finally {
            setJobsLoading(false)
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        setError(null)
    }

    const validateForm = (): boolean => {
        if (!formData.title.trim()) {
            setError('Job title is required')
            return false
        }
        if (formData.title.trim().length < 3) {
            setError('Job title must be at least 3 characters')
            return false
        }
        if (!formData.description.trim()) {
            setError('Job description is required')
            return false
        }
        if (formData.description.trim().length < 10) {
            setError('Description must be at least 10 characters')
            return false
        }
        if (!formData.location.trim()) {
            setError('Location is required')
            return false
        }
        return true
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError(null)

        if (!validateForm()) {
            return
        }

        setLoading(true)

        try {
            console.log('📝 Creating job...', formData)

            const jobData = {
                title: formData.title.trim(),
                description: formData.description.trim(),
                location: formData.location.trim(),
                job_type: formData.job_type,
                experience_level: formData.experience_level,
                salary_min: formData.salary_min ? parseInt(formData.salary_min) : undefined,
                salary_max: formData.salary_max ? parseInt(formData.salary_max) : undefined,
                currency: formData.currency,
                required_skills: formData.required_skills
                    .split(',')
                    .map(s => s.trim())
                    .filter(s => s.length > 0),
                status: formData.status,
                company: 1 // Default company - adjust based on user's company
            }

            const response = await jobsApi.create(jobData as any)
            console.log('✅ Job created:', response)

            // Add to jobs list
            setJobs(prev => [response, ...prev])

            // Reset form
            setFormData({
                title: '',
                description: '',
                location: '',
                job_type: 'full-time',
                experience_level: 'mid-level',
                salary_min: '',
                salary_max: '',
                currency: 'USD',
                required_skills: '',
                status: 'draft'
            })

            setShowForm(false)
            toast.success('Job posted successfully! 🎉')
        } catch (err: any) {
            console.error('❌ Job creation error:', err)
            const errorMsg = err.response?.data?.message || err.message || 'Failed to create job'
            setError(errorMsg)
            toast.error(errorMsg)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteJob = async (id: number) => {
        if (!confirm('Are you sure you want to delete this job?')) return

        try {
            await jobsApi.delete(id)
            setJobs(prev => prev.filter(j => j.id !== id))
            toast.success('Job deleted')
        } catch (err) {
            toast.error('Failed to delete job')
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">Manage Jobs</h1>
                        <p className="text-gray-600">Post new jobs and manage existing listings</p>
                    </div>
                    <Button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                    >
                        <Plus size={20} />
                        Post New Job
                    </Button>
                </div>

                {/* Job Posting Form */}
                {showForm && (
                    <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Post a New Job</h2>

                        {error && (
                            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Row 1: Title & Location */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Job Title *</label>
                                    <Input
                                        name="title"
                                        value={formData.title}
                                        onChange={handleChange}
                                        placeholder="e.g., Senior React Developer"
                                        className="h-11"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Location *</label>
                                    <Input
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                        placeholder="e.g., San Francisco, CA"
                                        className="h-11"
                                        disabled={loading}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Row 2: Job Type & Experience Level */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Job Type</label>
                                    <select
                                        name="job_type"
                                        value={formData.job_type}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600"
                                        disabled={loading}
                                    >
                                        <option value="full-time">Full Time</option>
                                        <option value="part-time">Part Time</option>
                                        <option value="contract">Contract</option>
                                        <option value="intern">Internship</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Experience Level</label>
                                    <select
                                        name="experience_level"
                                        value={formData.experience_level}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600"
                                        disabled={loading}
                                    >
                                        <option value="entry-level">Entry Level</option>
                                        <option value="mid-level">Mid Level</option>
                                        <option value="senior">Senior</option>
                                        <option value="lead">Lead</option>
                                    </select>
                                </div>
                            </div>

                            {/* Row 3: Salary Min & Max */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Salary Min</label>
                                    <Input
                                        type="number"
                                        name="salary_min"
                                        value={formData.salary_min}
                                        onChange={handleChange}
                                        placeholder="e.g., 80000"
                                        className="h-11"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Salary Max</label>
                                    <Input
                                        type="number"
                                        name="salary_max"
                                        value={formData.salary_max}
                                        onChange={handleChange}
                                        placeholder="e.g., 120000"
                                        className="h-11"
                                        disabled={loading}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-900 mb-2">Currency</label>
                                    <select
                                        name="currency"
                                        value={formData.currency}
                                        onChange={handleChange}
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600"
                                        disabled={loading}
                                    >
                                        <option value="USD">USD</option>
                                        <option value="EUR">EUR</option>
                                        <option value="GBP">GBP</option>
                                        <option value="INR">INR</option>
                                    </select>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">Job Description *</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe the job responsibilities, requirements, and benefits..."
                                    rows={5}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600 resize-none"
                                    disabled={loading}
                                    required
                                />
                            </div>

                            {/* Skills */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">Required Skills (comma-separated)</label>
                                <Input
                                    name="required_skills"
                                    value={formData.required_skills}
                                    onChange={handleChange}
                                    placeholder="e.g., React, Node.js, PostgreSQL"
                                    className="h-11"
                                    disabled={loading}
                                />
                            </div>

                            {/* Status */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">Status</label>
                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600"
                                    disabled={loading}
                                >
                                    <option value="draft">Draft (Not Published)</option>
                                    <option value="published">Publish Now</option>
                                </select>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg flex items-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Posting...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={18} />
                                            Post Job
                                        </>
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-6 py-2 rounded-lg"
                                    disabled={loading}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Jobs List */}
                <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                    <div className="px-8 py-6 border-b border-gray-200">
                        <h2 className="text-2xl font-bold text-gray-900">Posted Jobs ({jobs.length})</h2>
                    </div>

                    {jobsLoading ? (
                        <div className="p-8 text-center">
                            <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
                            <p className="text-gray-600">Loading jobs...</p>
                        </div>
                    ) : jobs.length === 0 ? (
                        <div className="p-12 text-center">
                            <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600 text-lg">No jobs posted yet</p>
                            <p className="text-gray-500 text-sm">Click "Post New Job" to get started</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-gray-200">
                            {jobs.map((job) => (
                                <div key={job.id} className="px-8 py-6 hover:bg-gray-50 transition-colors">
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
                                            <p className="text-gray-600 text-sm mt-1">
                                                📍 {job.location} • {job.job_type.replace('-', ' ')} • {job.experience_level}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${job.status === 'published'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {job.status === 'published' ? '🟢 Published' : '⚪ Draft'}
                                            </span>
                                        </div>
                                    </div>

                                    <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>

                                    {job.salary_min && job.salary_max && (
                                        <p className="text-indigo-600 font-semibold mb-4">
                                            💰 {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()} {job.currency}
                                        </p>
                                    )}

                                    <div className="flex gap-3">
                                        <Button
                                            onClick={() => router.push(`/recruiter/jobs/${job.id}`)}
                                            className="bg-blue-50 hover:bg-blue-100 text-blue-600 px-4 py-2 rounded-lg flex items-center gap-2"
                                        >
                                            <Eye size={16} />
                                            View
                                        </Button>
                                        <Button
                                            onClick={() => router.push(`/recruiter/jobs/${job.id}/edit`)}
                                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 px-4 py-2 rounded-lg flex items-center gap-2"
                                        >
                                            <Edit size={16} />
                                            Edit
                                        </Button>
                                        <Button
                                            onClick={() => handleDeleteJob(job.id)}
                                            className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-lg flex items-center gap-2"
                                        >
                                            <Trash2 size={16} />
                                            Delete
                                        </Button>
                                    </div>

                                    <p className="text-xs text-gray-500 mt-4">
                                        Posted on {new Date(job.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
