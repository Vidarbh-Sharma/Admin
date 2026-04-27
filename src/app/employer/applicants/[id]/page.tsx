'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Mail, Trash2, Download, Star, Calendar, FileText, Phone, Loader2, Save, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getMockApplications } from '@/lib/mock-data'
import { useUserRole } from '@/lib/hooks/useUserRole'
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
    const router = useRouter()
    const params = useParams()
    const { role } = useUserRole()
    const applicantId = params.id as string

    // Access control
    if (role !== 'COMPANY_ADMIN' && role !== 'RECRUITER') {
        return <AccessDenied role={role} requiredRole="COMPANY_ADMIN or RECRUITER" message="Only employers can manage applicants" />
    }

    const [applicant, setApplicant] = useState<ApplicantDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [notesTimeout, setNotesTimeout] = useState<NodeJS.Timeout | null>(null)
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)

    const [formData, setFormData] = useState({
        status: 'pending' as const,
        rating: 0,
        interview_date: '',
        interview_notes: '',
        employer_notes: ''
    })

    useEffect(() => {
        loadApplicant()
    }, [applicantId])

    const loadApplicant = async () => {
        try {
            setLoading(true)
            console.log(`Loading applicant ${applicantId}...`)
            // Load from mock data
            const all = getMockApplications()
            const data = all.find((a: any) => a.id === parseInt(applicantId))

            if (!data) {
                toast.error('Applicant not found')
                return
            }

            console.log('✅ Applicant data:', data)
            setApplicant(data)
            setFormData({
                status: data.status,
                rating: data.rating || 0,
                interview_date: data.interview_date || '',
                interview_notes: data.interview_notes || '',
                employer_notes: data.employer_notes || ''
            })
        } catch (err) {
            console.error('Failed to load applicant:', err)
            toast.error('Failed to load applicant details')
        } finally {
            setLoading(false)
        }
    }

    const handleSaveChanges = async () => {
        if (!applicant) return

        try {
            setSaving(true)
            // Update mock data in localStorage
            const all = getMockApplications()
            const updated = all.map((a: any) =>
                a.id === applicant.id
                    ? { ...a, ...formData, updated_at: new Date().toISOString() }
                    : a
            )
            localStorage.setItem('mockApplications', JSON.stringify(updated))
            setHasUnsavedChanges(false)
            toast.success('All changes saved')
            setApplicant(prev => prev ? { ...prev, ...formData } : null)
        } catch (err) {
            console.error('Failed to save:', err)
            toast.error('Failed to save changes')
        } finally {
            setSaving(false)
        }
    }

    const handleDelete = async () => {
        if (!applicant) return

        if (!window.confirm('Are you sure you want to delete this application? This cannot be undone.')) {
            return
        }

        try {
            setDeleting(true)
            // Delete from mock data
            const all = getMockApplications()
            const updated = all.filter((a: any) => a.id !== applicant.id)
            localStorage.setItem('mockApplications', JSON.stringify(updated))

            toast.success('Application deleted')
            router.push('/employer/applicants')
        } catch (err) {
            console.error('Failed to delete:', err)
            toast.error('Failed to delete application')
        } finally {
            setDeleting(false)
        }
    }

    const handleNotesChange = (notes: string) => {
        setFormData(prev => ({ ...prev, employer_notes: notes }))
        setHasUnsavedChanges(true)

        if (notesTimeout) clearTimeout(notesTimeout)
        const timeout = setTimeout(() => {
            try {
                // Auto-save notes to mock data
                const all = getMockApplications()
                const updated = all.map((a: any) =>
                    a.id === applicant?.id
                        ? { ...a, employer_notes: notes }
                        : a
                )
                localStorage.setItem('mockApplications', JSON.stringify(updated))
                toast.success('Notes auto-saved')
            } catch (err) {
                console.error('Failed to auto-save notes:', err)
            }
        }, 1000)
        setNotesTimeout(timeout)
    }

    const statusOptions = [
        { value: 'pending', label: '⏳ Pending' },
        { value: 'shortlisted', label: '⭐ Shortlisted' },
        { value: 'rejected', label: '❌ Rejected' },
        { value: 'hired', label: '✅ Hired' }
    ]

    const getStatusColor = (status: string) => {
        const colors: Record<string, string> = {
            'pending': 'bg-yellow-100 text-yellow-800',
            'shortlisted': 'bg-blue-100 text-blue-800',
            'rejected': 'bg-red-100 text-red-800',
            'hired': 'bg-green-100 text-green-800'
        }
        return colors[status] || 'bg-gray-100 text-gray-800'
    }

    if (loading) {
        return (
            <div className="p-8 text-center">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
                <p className="text-gray-600">Loading applicant details...</p>
            </div>
        )
    }

    if (!applicant) {
        return (
            <div className="p-8 text-center">
                <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <p className="text-red-600 text-lg mb-4">Applicant not found</p>
                <Button onClick={() => router.push('/employer/applicants')}>Back to Applicants</Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Back Button */}
                <Link
                    href="/employer/applicants"
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-8 font-semibold"
                >
                    <ArrowLeft size={20} />
                    Back to All Applicants
                </Link>

                {/* Unsaved Changes Alert */}
                {hasUnsavedChanges && (
                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-8 rounded">
                        <p className="text-blue-700 font-semibold">You have unsaved changes</p>
                    </div>
                )}

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Applicant Profile */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Profile Card */}
                        <div className="bg-white rounded-lg shadow-lg p-8">
                            {/* Header with Avatar */}
                            <div className="flex gap-6 mb-8">
                                <div className="w-20 h-20 bg-indigo-600 rounded-full flex items-center justify-center text-white text-2xl font-bold flex-shrink-0">
                                    {applicant.candidate.full_name.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1">
                                    <h1 className="text-3xl font-bold text-gray-900 mb-1">{applicant.candidate.full_name}</h1>
                                    <p className="text-lg text-indigo-600 font-semibold mb-4">{applicant.job.title}</p>

                                    {/* Contact Info */}
                                    <div className="flex flex-wrap gap-6">
                                        {applicant.candidate.email && (
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Mail size={16} />
                                                <a href={`mailto:${applicant.candidate.email}`} className="text-indigo-600 hover:underline">
                                                    {applicant.candidate.email}
                                                </a>
                                            </div>
                                        )}
                                        {applicant.candidate.phone_number && (
                                            <div className="flex items-center gap-2 text-gray-600">
                                                <Phone size={16} />
                                                {applicant.candidate.phone_number}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Application Details Grid */}
                            <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg mb-8">
                                <div>
                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Applied For</p>
                                    <p className="text-gray-900 font-semibold">{applicant.job.title}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Applied On</p>
                                    <p className="text-gray-900 font-semibold">{new Date(applicant.created_at).toLocaleDateString()}</p>
                                </div>
                                {applicant.job.location && (
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Location</p>
                                        <p className="text-gray-900 font-semibold">{applicant.job.location}</p>
                                    </div>
                                )}
                                {applicant.resume_file && (
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase font-semibold mb-1">Resume</p>
                                        <a
                                            href={applicant.resume_file}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-indigo-600 hover:underline font-semibold inline-flex items-center gap-1"
                                        >
                                            <Download size={14} />
                                            View
                                        </a>
                                    </div>
                                )}
                            </div>

                            {/* Cover Letter */}
                            {applicant.cover_letter && (
                                <div>
                                    <h2 className="text-lg font-bold text-gray-900 mb-4">Cover Letter</h2>
                                    <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                                        <p className="text-gray-700 whitespace-pre-wrap">{applicant.cover_letter}</p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Employer Notes */}
                        <div className="bg-white rounded-lg shadow-lg p-8">
                            <h2 className="text-lg font-bold text-gray-900 mb-4">Employer Notes</h2>
                            <textarea
                                value={formData.employer_notes}
                                onChange={(e) => handleNotesChange(e.target.value)}
                                placeholder="Add private notes about this candidate..."
                                rows={5}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 resize-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent"
                            />
                            <p className="text-xs text-gray-500 mt-2">Auto-saves after 1 second of inactivity</p>
                        </div>
                    </div>

                    {/* Right Column - Management Panel */}
                    <div className="space-y-6">
                        {/* Status Card */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-bold text-gray-700 uppercase mb-3">Application Status</h3>
                            <select
                                value={formData.status}
                                onChange={(e) => {
                                    setFormData(prev => ({ ...prev, status: e.target.value as any }))
                                    setHasUnsavedChanges(true)
                                }}
                                className={`w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium focus:ring-2 focus:ring-indigo-600`}
                            >
                                {statusOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Rating Card */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-bold text-gray-700 uppercase mb-3">Rating</h3>
                            <div className="space-y-3">
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(i => (
                                        <button
                                            key={i}
                                            onClick={() => {
                                                setFormData(prev => ({ ...prev, rating: i }))
                                                setHasUnsavedChanges(true)
                                            }}
                                            className="focus:outline-none"
                                        >
                                            <Star
                                                size={24}
                                                className={`cursor-pointer transition-colors ${i <= formData.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                                            />
                                        </button>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2">
                                    <input
                                        type="number"
                                        min="0"
                                        max="5"
                                        step="0.5"
                                        value={formData.rating}
                                        onChange={(e) => {
                                            setFormData(prev => ({ ...prev, rating: parseFloat(e.target.value) || 0 }))
                                            setHasUnsavedChanges(true)
                                        }}
                                        className="w-16 px-3 py-1 rounded border border-gray-300 text-gray-900"
                                    />
                                    <span className="text-gray-600">/ 5</span>
                                </div>
                            </div>
                        </div>

                        {/* Interview Date Card */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-bold text-gray-700 uppercase mb-3">Interview Date</h3>
                            <input
                                type="date"
                                value={formData.interview_date}
                                onChange={(e) => {
                                    setFormData(prev => ({ ...prev, interview_date: e.target.value }))
                                    setHasUnsavedChanges(true)
                                }}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900"
                            />
                        </div>

                        {/* Interview Notes Card */}
                        <div className="bg-white rounded-lg shadow-lg p-6">
                            <h3 className="text-sm font-bold text-gray-700 uppercase mb-3">Interview Notes</h3>
                            <textarea
                                value={formData.interview_notes}
                                onChange={(e) => {
                                    setFormData(prev => ({ ...prev, interview_notes: e.target.value }))
                                    setHasUnsavedChanges(true)
                                }}
                                placeholder="Add notes from the interview..."
                                rows={3}
                                className="w-full px-4 py-2 rounded-lg border border-gray-300 bg-white text-gray-900 resize-none focus:ring-2 focus:ring-indigo-600"
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="space-y-3">
                            <button
                                onClick={handleSaveChanges}
                                disabled={saving || !hasUnsavedChanges}
                                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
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

                            <a
                                href={`mailto:${applicant.candidate.email}`}
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
                            >
                                <Mail size={18} />
                                Send Email
                            </a>

                            <button
                                onClick={handleDelete}
                                disabled={deleting}
                                className="w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2"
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
        </div>
    )
}
