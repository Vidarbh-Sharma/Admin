'use client'

import { useState, useEffect } from 'react'
import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useRouter } from 'next/navigation'
import { Loader2, Search, Mail, Phone, FileText, Star, Calendar, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { applicantsApi } from '@/lib/api/applicants'
import { AccessDenied } from '@/components/AccessDenied'

interface Applicant {
    id: number
    candidate: {
        id: number
        email: string
        full_name: string
        phone_number?: string
    }
    job: {
        id: number
        title: string
    }
    status: 'pending' | 'shortlisted' | 'rejected' | 'hired'
    cover_letter?: string
    resume_file?: string
    employer_notes?: string
    rating?: number
    interview_date?: string
    created_at: string
}

export default function RecruiterApplicationsPage() {
    const { role } = useUserRole()
    const router = useRouter()
    const [applicants, setApplicants] = useState<Applicant[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [deletingId, setDeletingId] = useState<number | null>(null)

    // Access control
    if (role !== 'RECRUITER') {
        return <AccessDenied role={role} requiredRole="RECRUITER" message="Only recruiters can view applications" />
    }

    // Load applications on mount
    useEffect(() => {
        loadApplications()
    }, [])

    const loadApplications = async () => {
        try {
            setLoading(true)
            // Get all applications for recruiter's jobs
            const data = await applicantsApi.getAll({ limit: 100 })
            setApplicants(data.results || data || [])
        } catch (err: any) {
            console.error('Failed to load applications:', err)
            toast.error('Failed to load applications')
        } finally {
            setLoading(false)
        }
    }

    const handleSelectApplicant = (applicant: Applicant) => {
        router.push(`/recruiter/applicants/${applicant.id}`)
    }

    const handleDeleteApplicant = async (applicantId: number, e: React.MouseEvent) => {
        e.stopPropagation()

        if (!window.confirm('Are you sure you want to delete this application? This cannot be undone.')) {
            return
        }

        try {
            setDeletingId(applicantId)
            console.log(`🗑️ Deleting applicant ${applicantId}...`)
            await applicantsApi.delete(applicantId)

            setApplicants(prev => prev.filter(a => a.id !== applicantId))
            toast.success('Application deleted')
        } catch (err: any) {
            console.error('❌ Failed to delete:', err)
            const errorMsg = err.response?.data?.detail || 'Failed to delete'
            toast.error(errorMsg)
        } finally {
            setDeletingId(null)
        }
    }

    // Filter applicants by search
    const filteredApplicants = applicants.filter(a =>
        a.candidate.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.candidate.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.job.title.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const statusConfig = {
        'pending': { label: '⏳ Pending', color: 'bg-yellow-100 text-yellow-800' },
        'shortlisted': { label: '⭐ Shortlisted', color: 'bg-blue-100 text-blue-800' },
        'rejected': { label: '❌ Rejected', color: 'bg-red-100 text-red-800' },
        'hired': { label: '✅ Hired', color: 'bg-green-100 text-green-800' }
    }

    const getStatusColor = (status: string) => {
        return statusConfig[status as keyof typeof statusConfig]?.color || ''
    }

    const getStatusLabel = (status: string) => {
        return statusConfig[status as keyof typeof statusConfig]?.label || status
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Applications</h1>
                    <p className="text-gray-600">Review and manage job applications</p>
                </div>

                {/* Search Bar */}
                <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                    <div className="flex gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <Input
                                type="text"
                                placeholder="Search by candidate name, email, or job title..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-12 pl-12"
                            />
                        </div>
                    </div>
                </div>

                {/* Applicants List */}
                {loading ? (
                    <div className="text-center p-12">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
                        <p className="text-gray-600">Loading applications...</p>
                    </div>
                ) : filteredApplicants.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-lg">
                        <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 text-lg">No applications found</p>
                        <p className="text-gray-500 text-sm">Applications will appear here once candidates apply</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredApplicants.map((applicant) => (
                            <div
                                key={applicant.id}
                                onClick={() => handleSelectApplicant(applicant.id)}
                                className="bg-white rounded-lg shadow-lg p-6 cursor-pointer hover:shadow-xl hover:bg-gray-50 transition-all"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-lg font-bold text-gray-900 mb-1">
                                            {applicant.candidate.full_name}
                                        </h3>
                                        <p className="text-gray-600 text-sm mb-4">
                                            Applied for: <span className="font-semibold text-indigo-600">{applicant.job.title}</span>
                                        </p>

                                        {/* Contact Info */}
                                        <div className="flex flex-wrap gap-6 mb-4">
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Mail size={16} />
                                                <a
                                                    href={`mailto:${applicant.candidate.email}`}
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="text-indigo-600 hover:underline"
                                                >
                                                    {applicant.candidate.email}
                                                </a>
                                            </div>
                                            {applicant.candidate.phone_number && (
                                                <div className="flex items-center gap-2 text-gray-600">
                                                    <Phone size={16} />
                                                    {applicant.candidate.phone_number}
                                                </div>
                                            )}
                                            {applicant.resume_file && (
                                                <a
                                                    href={applicant.resume_file}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    onClick={(e) => e.stopPropagation()}
                                                    className="flex items-center gap-2 text-indigo-600 hover:underline"
                                                >
                                                    <FileText size={16} />
                                                    Resume
                                                </a>
                                            )}
                                        </div>

                                        {/* Meta Info */}
                                        <div className="flex flex-wrap gap-6 text-sm text-gray-600">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={14} />
                                                Applied {new Date(applicant.created_at).toLocaleDateString()}
                                            </div>
                                            {applicant.rating && applicant.rating > 0 && (
                                                <div className="flex items-center gap-2">
                                                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                                                    {applicant.rating} / 5
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Status Badge & Actions */}
                                    <div className="flex flex-col items-end gap-4">
                                        <div className={`px-4 py-2 rounded-full font-semibold text-sm whitespace-nowrap ${getStatusColor(applicant.status)}`}>
                                            {getStatusLabel(applicant.status)}
                                        </div>

                                        {/* Delete Button */}
                                        <button
                                            onClick={(e) => handleDeleteApplicant(applicant.id, e)}
                                            disabled={deletingId === applicant.id}
                                            className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors disabled:opacity-50"
                                            title="Delete application"
                                        >
                                            {deletingId === applicant.id ? (
                                                <Loader2 size={18} className="animate-spin" />
                                            ) : (
                                                <Trash2 size={18} />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Click to View Hint */}
                                <div className="text-xs text-indigo-600 font-semibold">
                                    Click to view & edit details →
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
