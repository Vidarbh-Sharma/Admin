'use client'

import { useState, useEffect, useRef } from 'react'
import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'
import { Search, Briefcase, MapPin, DollarSign, Loader2, X, Send } from 'lucide-react'
import { toast } from 'sonner'
import { mockJobs, saveMockApplication } from '@/lib/mock-data'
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
    currency?: string
    status: string
    company: {
        id: number
        name: string
        logo?: string
    }
    created_at: string
}

interface ApplicationForm {
    jobId: number
    coverLetter: string
    resumeFile: File | null
}

export default function CandidateJobsPage() {
    const { role } = useUserRole()
    const router = useRouter()
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)

    const [jobs, setJobs] = useState<Job[]>([])
    const [loading, setLoading] = useState(true)
    const [searching, setSearching] = useState(false)
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedJobForApply, setSelectedJobForApply] = useState<Job | null>(null)
    const [applying, setApplying] = useState(false)

    const [applicationForm, setApplicationForm] = useState<ApplicationForm>({
        jobId: 0,
        coverLetter: '',
        resumeFile: null
    })

    // Access control - Only CANDIDATE can view
    if (role !== 'CANDIDATE') {
        return (
            <AccessDenied
                role={role}
                requiredRole="CANDIDATE"
                message="Only job seekers can browse and apply to jobs."
            />
        )
    }

    // Load jobs on mount
    useEffect(() => {
        loadJobs()

        // Cleanup on unmount
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current)
            }
        }
    }, [])

    const loadJobs = async () => {
        try {
            setLoading(true)
            // Using MOCK DATA - no API call needed
            setJobs(mockJobs)
            console.log('✅ Loaded mock jobs:', mockJobs.length)
        } catch (err) {
            console.error('Failed to load jobs:', err)
            toast.error('Failed to load jobs')
        } finally {
            setLoading(false)
        }
    }

    const performSearch = (query: string) => {
        if (!query.trim()) {
            setJobs(mockJobs)
            setSearching(false)
            return
        }

        // Filter mock jobs by search query
        const filtered = mockJobs.filter(job =>
            job.title.toLowerCase().includes(query.toLowerCase()) ||
            job.company.name.toLowerCase().includes(query.toLowerCase()) ||
            job.location.toLowerCase().includes(query.toLowerCase()) ||
            job.description.toLowerCase().includes(query.toLowerCase())
        )
        setJobs(filtered)
        console.log('✅ Search results:', filtered.length)
        setSearching(false)
    }

    const handleSearch = (query: string) => {
        setSearchQuery(query)
        setSearching(true)

        // Clear previous timeout
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current)
        }

        // Debounce search - wait 300ms before filtering
        searchTimeoutRef.current = setTimeout(() => {
            performSearch(query)
        }, 300)
    }

    const handleApplyClick = (job: Job) => {
        setSelectedJobForApply(job)
        setApplicationForm({
            jobId: job.id,
            coverLetter: '',
            resumeFile: null
        })
    }

    const handleResumeSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Validate file type
            const validTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
            if (!validTypes.includes(file.type)) {
                toast.error('Only PDF and DOC files allowed')
                return
            }
            // Validate file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must be less than 5MB')
                return
            }
            setApplicationForm(prev => ({
                ...prev,
                resumeFile: file
            }))
            toast.success(`Resume selected: ${file.name}`)
        }
    }

    const handleSubmitApplication = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setApplying(true)

        try {
            console.log('📝 Submitting application...', {
                jobId: applicationForm.jobId,
                hasCoverLetter: !!applicationForm.coverLetter,
                hasResume: !!applicationForm.resumeFile
            })

            // Get current user from localStorage
            const userStr = localStorage.getItem('user')
            const user = userStr ? JSON.parse(userStr) : { id: 1, email: 'candidate@example.com', full_name: 'Test Candidate' }

            // Find the job
            const job = mockJobs.find(j => j.id === applicationForm.jobId)
            if (!job) {
                toast.error('Job not found')
                return
            }

            // Create mock application (no file upload needed for mock)
            const mockApplication = {
                candidate: {
                    id: user.id,
                    email: user.email,
                    full_name: user.full_name,
                    phone_number: user.phone_number || '+1 (555) 000-0000'
                },
                job: {
                    id: job.id,
                    title: job.title
                },
                status: 'pending',
                cover_letter: applicationForm.coverLetter || '',
                resume_file: applicationForm.resumeFile ? 'resume.pdf' : null,
                employer_notes: '',
                rating: 0,
                interview_date: null,
                interview_notes: '',
                created_at: new Date().toISOString()
            }

            // Save to mock storage
            const saved = saveMockApplication(mockApplication)

            console.log('✅ Application created:', saved)

            // Show success
            toast.success('Application submitted successfully! 🎉')

            // Clear form
            setSelectedJobForApply(null)
            setApplicationForm({
                jobId: 0,
                coverLetter: '',
                resumeFile: null
            })

            // Redirect to my applications
            setTimeout(() => {
                router.push('/candidate/my-applications')
            }, 1000)
        } catch (err) {
            console.error('❌ Application error:', err)
            const errorMsg = err instanceof Error ? err.message : 'Failed to submit application'
            toast.error(errorMsg)
        } finally {
            setApplying(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Find Your Next Job</h1>
                    <p className="text-gray-600">Browse and apply to job listings</p>
                </div>

                {/* Search Bar */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <Input
                                type="text"
                                placeholder="Search jobs by title, company, location..."
                                value={searchQuery}
                                onChange={(e) => handleSearch(e.target.value)}
                                className="h-12 pl-12"
                            />
                        </div>
                        <Button
                            onClick={() => {
                                setSearchQuery('')
                                setJobs(mockJobs)
                                toast.info('Showing all jobs')
                            }}
                            className="bg-gray-500 hover:bg-gray-600 text-white px-6 rounded-lg"
                            disabled={!searchQuery || searching}
                        >
                            Reset
                        </Button>
                    </div>
                    {searchQuery && (
                        <p className="text-sm text-gray-500 mt-3">
                            Found {jobs.length} job{jobs.length !== 1 ? 's' : ''} for "{searchQuery}"
                        </p>
                    )}
                </div>

                {/* Jobs List */}
                {loading ? (
                    <div className="text-center p-12">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
                        <p className="text-gray-600">Loading jobs...</p>
                    </div>
                ) : jobs.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-lg">
                        <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 text-lg">No jobs found</p>
                        <p className="text-gray-500 text-sm">Try adjusting your search</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {jobs.map((job) => (
                            <div key={job.id} className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow">
                                {/* Job Header */}
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <h2 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h2>
                                        <p className="text-indigo-600 font-semibold">{job.company.name}</p>
                                    </div>
                                    <Button
                                        onClick={() => handleApplyClick(job)}
                                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg"
                                    >
                                        Apply Now
                                    </Button>
                                </div>

                                {/* Job Details */}
                                <div className="flex flex-wrap gap-6 mb-6 text-gray-700">
                                    <div className="flex items-center gap-2">
                                        <MapPin size={18} className="text-gray-400" />
                                        <span>{job.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Briefcase size={18} className="text-gray-400" />
                                        <span className="capitalize">{job.job_type.replace('-', ' ')}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm bg-gray-100 px-3 py-1 rounded-full capitalize">
                                            {job.experience_level}
                                        </span>
                                    </div>
                                </div>

                                {/* Salary */}
                                {job.salary_min && job.salary_max && (
                                    <div className="flex items-center gap-2 mb-6 text-indigo-600 font-semibold">
                                        <DollarSign size={18} />
                                        <span>
                                            {job.salary_min.toLocaleString()} - {job.salary_max.toLocaleString()} {job.currency || 'USD'}
                                        </span>
                                    </div>
                                )}

                                {/* Description */}
                                <p className="text-gray-700 mb-6 line-clamp-3">{job.description}</p>

                                {/* Posted Date */}
                                <p className="text-xs text-gray-500">
                                    Posted on {new Date(job.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Application Modal */}
            {selectedJobForApply && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        {/* Modal Header */}
                        <div className="sticky top-0 flex justify-between items-center p-8 border-b border-gray-200 bg-white">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900">Apply for Position</h2>
                                <p className="text-gray-600">{selectedJobForApply.title}</p>
                            </div>
                            <button
                                onClick={() => setSelectedJobForApply(null)}
                                className="text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                <X size={24} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <form onSubmit={handleSubmitApplication} className="p-8 space-y-6">
                            {/* Cover Letter */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-3">
                                    Cover Letter (Optional)
                                </label>
                                <textarea
                                    value={applicationForm.coverLetter}
                                    onChange={(e) => setApplicationForm(prev => ({
                                        ...prev,
                                        coverLetter: e.target.value
                                    }))}
                                    placeholder="Tell the employer about yourself, your experience, and why you're a good fit for this role..."
                                    rows={6}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none"
                                    disabled={applying}
                                />
                                <p className="text-xs text-gray-500 mt-2">Tip: Write a personalized cover letter to increase your chances</p>
                            </div>

                            {/* Resume Upload */}
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-3">
                                    Upload Resume (Optional)
                                </label>
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-indigo-600 transition-colors">
                                    <input
                                        type="file"
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleResumeSelect}
                                        className="hidden"
                                        id="resume-input"
                                        disabled={applying}
                                    />
                                    <label htmlFor="resume-input" className="cursor-pointer">
                                        {applicationForm.resumeFile ? (
                                            <div className="text-green-600">
                                                <p className="font-semibold">✓ {applicationForm.resumeFile.name}</p>
                                                <p className="text-xs text-gray-500">({(applicationForm.resumeFile.size / 1024 / 1024).toFixed(2)} MB)</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-gray-900 font-semibold mb-1">Click to upload or drag & drop</p>
                                                <p className="text-xs text-gray-500">PDF, DOC, or DOCX • Max 5MB</p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                                {applicationForm.resumeFile && (
                                    <button
                                        type="button"
                                        onClick={() => setApplicationForm(prev => ({
                                            ...prev,
                                            resumeFile: null
                                        }))}
                                        className="text-xs text-red-600 hover:text-red-700 mt-2"
                                    >
                                        Remove file
                                    </button>
                                )}
                            </div>

                            {/* Submit Button */}
                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={applying}
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg flex items-center justify-center gap-2"
                                >
                                    {applying ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            <Send size={18} />
                                            Submit Application
                                        </>
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => setSelectedJobForApply(null)}
                                    className="bg-gray-200 hover:bg-gray-300 text-gray-900 px-6 py-3 rounded-lg"
                                    disabled={applying}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
