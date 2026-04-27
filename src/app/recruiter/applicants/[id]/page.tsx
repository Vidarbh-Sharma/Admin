'use client'

import { useState, useEffect, useCallback } from 'react'
import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Trash2, Download, Star, Calendar, FileText, Phone, MapPin, Loader2, Save, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { applicantsApi } from '@/lib/api/applicants'
import { AccessDenied } from '@/components/AccessDenied'

interface ApplicantDetail {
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
        location?: string
        company?: {
            name: string
        }
    }
    status: 'pending' | 'shortlisted' | 'rejected' | 'hired'
    cover_letter?: string
    resume_file?: string
    employer_notes?: string
    rating?: number
    interview_date?: string
    interview_notes?: string
    created_at: string
    updated_at: string
}

export default function ApplicantDetailPage() {
    const { role } = useUserRole()
    const router = useRouter()
    const params = useParams()
    const applicantId = params.id as string

    const [applicant, setApplicant] = useState<ApplicantDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [notesTimeout, setNotesTimeout] = useState<NodeJS.Timeout | null>(null)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        status: 'pending',
        rating: 0,
        interview_date: '',
        interview_notes: '',
        employer_notes: ''
    })

    // Access control
    if (role !== 'RECRUITER') {
        return <AccessDenied role={role} requiredRole="RECRUITER" message="Only recruiters can manage applicants" />
    }

    // Load applicant details
    useEffect(() => {
        loadApplicant()
    }, [applicantId])

    const loadApplicant = async () => {
        try {
            setLoading(true)
            const data = await applicantsApi.getById(applicantId)
            setApplicant(data)
            setFormData({
                status: data.status || 'pending',
                rating: data.rating || 0,
                interview_date: data.interview_date || '',
                interview_notes: data.interview_notes || '',
                employer_notes: data.employer_notes || ''
            })
        } catch (err: any) {
            console.error('Failed to load applicant:', err)
            toast.error('Failed to load applicant details')
            router.push('/recruiter/applications')
        } finally {
            setLoading(false)
        }
    }

    // Auto-save notes with debounce
    const handleNotesChange = useCallback((notes: string) => {
        setFormData(prev => ({
            ...prev,
            employer_notes: notes
        }))
        setHasUnsavedChanges(true)

        // Clear existing timeout
        if (notesTimeout) clearTimeout(notesTimeout)

        // Set new timeout for auto-save
        const timeout = setTimeout(() => {
            saveNotes(notes)
        }, 1000)
        setNotesTimeout(timeout)
    }, [notesTimeout])

    const saveNotes = async (notes: string) => {
        try {
            setSaving(true)
            await applicantsApi.addNotes(parseInt(applicantId), notes)
            setHasUnsavedChanges(false)
            toast.success('Notes saved')
        } catch (err: any) {
            console.error('Failed to save notes:', err)
            toast.error('Failed to save notes')
        } finally {
            setSaving(false)
        }
    }

    const handleStatusChange = async (newStatus: string) => {
        try {
            setSaving(true)
            console.log(`📝 Updating status to ${newStatus}...`)
            await applicantsApi.updateStatus(parseInt(applicantId), newStatus)
            setFormData(prev => ({
                ...prev,
                status: newStatus
            }))
            setApplicant(prev => prev ? { ...prev, status: newStatus as any } : null)
            toast.success(`Status updated to ${newStatus}`)
        } catch (err: any) {
            console.error('Failed to update status:', err)
            const errorMsg = err.response?.data?.detail || 'Failed to update status'
            toast.error(errorMsg)
        } finally {
            setSaving(false)
        }
    }

    const handleSaveAllChanges = async () => {
        try {
            setSaving(true)
            console.log('💾 Saving all changes...')

            await applicantsApi.update(parseInt(applicantId), {
                status: formData.status,
                rating: formData.rating,
                interview_date: formData.interview_date || undefined,
                interview_notes: formData.interview_notes || undefined,
                employer_notes: formData.employer_notes
            })

            setApplicant(prev => prev ? {
                ...prev,
                status: formData.status as any,
                rating: formData.rating,
                interview_date: formData.interview_date,
                interview_notes: formData.interview_notes,
                employer_notes: formData.employer_notes
            } : null)

            setHasUnsavedChanges(false)
            toast.success('All changes saved')
        } catch (err: any) {
            console.error('Failed to save changes:', err)
            const errorMsg = err.response?.data?.detail || 'Failed to save changes'
            toast.error(errorMsg)
        } finally {
            setSaving(false)
        }
    }

    const handleDeleteApplicant = async () => {
        if (!window.confirm('Are you sure you want to delete this application? This cannot be undone.')) {
            return
        }

        try {
            setDeleting(true)
            console.log('🗑️ Deleting applicant...')
            await applicantsApi.delete(parseInt(applicantId))
            toast.success('Application deleted')
            router.push('/recruiter/applications')
        } catch (err: any) {
            console.error('Failed to delete applicant:', err)
            const errorMsg = err.response?.data?.detail || 'Failed to delete application'
            toast.error(errorMsg)
        } finally {
            setDeleting(false)
        }
    }

    const handleSendEmail = () => {
        if (!applicant?.candidate.email) {
            toast.error('No email address available')
            return
        }
        window.open(`mailto:${applicant.candidate.email}`, '_blank')
    }

    const getStatusColor = (status: string) => {
        const colors = {
            'pending': 'bg-yellow-100 text-yellow-800',
            'shortlisted': 'bg-blue-100 text-blue-800',
            'rejected': 'bg-red-100 text-red-800',
            'hired': 'bg-green-100 text-green-800'
        }
        return colors[status as keyof typeof colors] || colors.pending
    }

    const getStatusLabel = (status: string) => {
        const labels = {
            'pending': '⏳ Pending',
            'shortlisted': '⭐ Shortlisted',
            'rejected': '❌ Rejected',
            'hired': '✅ Hired'
        }
        return labels[status as keyof typeof labels] || status
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 p-8 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
                    <p className="text-gray-600">Loading applicant details...</p>
                </div>
            </div>
        )
    }

    if (!applicant) {
        return (
            <div className="min-h-screen bg-gray-50 p-8">
                <div className="max-w-4xl mx-auto">
                    <p className="text-red-600 mb-4">Applicant not found</p>
                    <Link href="/recruiter/applications">
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                            Back to Applications
                        </Button>
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <Link href="/recruiter/applications" className="text-indigo-600 hover:text-indigo-700 font-semibold flex items-center gap-2 mb-6">
                        <ArrowLeft size={18} />
                        Back to All Applicants
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Applicant Card */}
                        <div className="bg-white rounded-lg shadow-lg p-8">
                            <div className="flex items-start gap-6 mb-8">
                                {/* Avatar */}
                                <div className="w-24 h-24 bg-indigo-600 rounded-lg flex items-center justify-center text-white text-3xl font-bold">
                                    {applicant.candidate.full_name.charAt(0).toUpperCase()}
                                </div>

                                {/* Applicant Info */}
                                <div className="flex-1">
                                    <h1 className="text-3xl font-bold text-gray-900 mb-1">
                                        {applicant.candidate.full_name}
                                    </h1>
                                    <p className="text-xl text-indigo-600 font-semibold mb-4">
                                        {applicant.job.title}
                                    </p>

                                    {/* Contact Info */}
                                    <div className="flex flex-wrap gap-4 text-gray-600">
                                        <a href={`mailto:${applicant.candidate.email}`} className="flex items-center gap-2 hover:text-indigo-600">
                                            <Mail size={16} />
                                            {applicant.candidate.email}
                                        </a>
                                        {applicant.candidate.phone_number && (
                                            <div className="flex items-center gap-2">
                                                <Phone size={16} />
                                                {applicant.candidate.phone_number}
                                            </div>
                                        )}
                                        {applicant.job.location && (
                                            <div className="flex items-center gap-2">
                                                <MapPin size={16} />
                                                {applicant.job.location}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Application Details Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
                                <div>
                                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">Applied For</p>
                                    <p className="font-semibold text-gray-900">{applicant.job.title}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">Applied On</p>
                                    <p className="font-semibold text-gray-900">
                                        {new Date(applicant.created_at).toLocaleDateString()}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">Experience</p>
                                    <p className="font-semibold text-gray-900">N/A years</p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-gray-600 mb-1 uppercase">Resume</p>
                                    {applicant.resume_file ? (
                                        <a
                                            href={applicant.resume_file}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="font-semibold text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                                        >
                                            <Download size={14} />
                                            View
                                        </a>
                                    ) : (
                                        <p className="font-semibold text-gray-500">Not provided</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Cover Letter */}
                        {applicant.cover_letter && (
                            <div className="bg-white rounded-lg shadow-lg p-8">
                                <h3 className="text-lg font-bold text-gray-900 mb-4">Cover Letter</h3>
                                <p className="text-gray-700 whitespace-pre-wrap leading-relaxed bg-gray-50 p-6 rounded-lg border border-gray-200">
                                    {applicant.cover_letter}
                                </p>
                            </div>
                        )}

                        {/* Employer Notes */}
                        <div className="bg-white rounded-lg shadow-lg p-8">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Employer Notes</h3>
                            <textarea
                                value={formData.employer_notes}
                                onChange={(e) => handleNotesChange(e.target.value)}
                                placeholder="Add private notes about this candidate..."
                                rows={5}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none"
                            />
                            <p className="text-xs text-gray-500 mt-2">
                                {saving ? '⏳ Auto-saving...' : '✓ Auto-saves after 1 second of inactivity'}
                            </p>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Status Card */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-semibold text-gray-600 mb-4 uppercase">Application Status</h3>
                            <select
                                value={formData.status}
                                onChange={(e) => handleStatusChange(e.target.value)}
                                disabled={saving}
                                className={`w-full px-4 py-3 rounded-lg border-2 font-semibold text-center focus:outline-none focus:ring-2 focus:ring-indigo-600 ${getStatusColor(formData.status)}`}
                            >
                                <option value="pending">⏳ Pending</option>
                                <option value="shortlisted">⭐ Shortlisted</option>
                                <option value="rejected">❌ Rejected</option>
                                <option value="hired">✅ Hired</option>
                            </select>
                        </div>

                        {/* Rating */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-semibold text-gray-600 mb-4 uppercase">Rating</h3>
                            <div className="flex gap-2 mb-4">
                                {[1, 2, 3, 4, 5].map(i => (
                                    <button
                                        key={i}
                                        onClick={() => setFormData(prev => ({ ...prev, rating: i }))}
                                        className="transition-transform hover:scale-110"
                                    >
                                        <Star
                                            size={28}
                                            className={`${i <= formData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                        />
                                    </button>
                                ))}
                            </div>
                            <p className="text-sm text-gray-600">
                                {formData.rating > 0 ? `${formData.rating} / 5 stars` : 'No rating'}
                            </p>
                        </div>

                        {/* Interview Date */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-semibold text-gray-600 mb-4 uppercase">Interview Date</h3>
                            <div className="flex gap-2">
                                <Calendar size={20} className="text-gray-400 flex-shrink-0" />
                                <input
                                    type="date"
                                    value={formData.interview_date}
                                    onChange={(e) => setFormData(prev => ({
                                        ...prev,
                                        interview_date: e.target.value
                                    }))}
                                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* Interview Notes */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-semibold text-gray-600 mb-4 uppercase">Interview Notes</h3>
                            <textarea
                                value={formData.interview_notes}
                                onChange={(e) => setFormData(prev => ({
                                    ...prev,
                                    interview_notes: e.target.value
                                }))}
                                placeholder="Notes from interview..."
                                rows={4}
                                className="w-full px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600 focus:border-transparent resize-none"
                            />
                        </div>

                        {/* Save Changes Alert */}
                        {hasUnsavedChanges && (
                            <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded flex gap-3">
                                <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-semibold text-blue-900">Unsaved Changes</p>
                                    <p className="text-sm text-blue-700">Some changes haven't been saved yet</p>
                                </div>
                            </div>
                        )}

                        {/* Save Button */}
                        <button
                            onClick={handleSaveAllChanges}
                            disabled={saving}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                        >
                            {saving ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Save All Changes
                                </>
                            )}
                        </button>

                        {/* Action Buttons */}
                        <button
                            onClick={handleSendEmail}
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                        >
                            <Mail size={18} />
                            Send Email
                        </button>

                        <button
                            onClick={handleDeleteApplicant}
                            disabled={deleting}
                            className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                        >
                            {deleting ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Deleting...
                                </>
                            ) : (
                                <>
                                    <Trash2 size={18} />
                                    Delete Application
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
