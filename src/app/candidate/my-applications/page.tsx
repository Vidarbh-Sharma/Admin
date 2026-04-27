'use client'

import { useState, useEffect } from 'react'
import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Loader2, FileText, MapPin, Briefcase, Calendar, CheckCircle, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getMockApplications } from '@/lib/mock-data'
import { AccessDenied } from '@/components/AccessDenied'

interface Application {
    id: number
    job: {
        id: number
        title: string
        location: string
        company: {
            name: string
        }
    }
    status: 'pending' | 'shortlisted' | 'rejected' | 'hired'
    cover_letter?: string
    resume_file?: string
    created_at: string
    updated_at: string
}

const statusConfig = {
    pending: {
        badge: '⏳ Pending',
        color: 'bg-yellow-100 text-yellow-800',
        icon: AlertCircle
    },
    shortlisted: {
        badge: '⭐ Shortlisted',
        color: 'bg-blue-100 text-blue-800',
        icon: CheckCircle
    },
    rejected: {
        badge: '❌ Rejected',
        color: 'bg-red-100 text-red-800',
        icon: AlertCircle
    },
    hired: {
        badge: '✅ Hired',
        color: 'bg-green-100 text-green-800',
        icon: CheckCircle
    }
}

export default function MyApplicationsPage() {
    const { role } = useUserRole()
    const router = useRouter()
    const [applications, setApplications] = useState<Application[]>([])
    const [loading, setLoading] = useState(true)

    // Access control
    if (role !== 'CANDIDATE') {
        return <AccessDenied role={role} requiredRole="CANDIDATE" message="You can only view your own applications" />
    }

    // Load applications on mount
    useEffect(() => {
        loadApplications()
    }, [])

    const loadApplications = async () => {
        try {
            setLoading(true)
            // Load from mock data
            // (In real app, backend would filter by candidate from JWT token)
            const data = getMockApplications()
            console.log('✅ Loaded mock applications:', data.length)
            setApplications(data)
        } catch (err) {
            console.error('Failed to load applications:', err)
            toast.error('Failed to load applications')
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status: string) => {
        const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending
        return {
            badge: config.badge,
            className: config.color,
            Icon: config.icon
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">My Applications</h1>
                        <p className="text-gray-600">Track your job applications and their status</p>
                    </div>
                    <Link href="/candidate/jobs">
                        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg">
                            + Apply for More Jobs
                        </Button>
                    </Link>
                </div>

                {/* Applications List */}
                {loading ? (
                    <div className="text-center p-12">
                        <Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600 mb-2" />
                        <p className="text-gray-600">Loading applications...</p>
                    </div>
                ) : applications.length === 0 ? (
                    <div className="text-center p-12 bg-white rounded-lg border border-gray-200">
                        <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 text-lg mb-2">No applications yet</p>
                        <p className="text-gray-500 text-sm mb-6">Start applying to jobs to see your applications here</p>
                        <Link href="/candidate/jobs">
                            <Button className="bg-indigo-600 hover:bg-indigo-700 text-white">
                                Explore Jobs
                            </Button>
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {applications.map((app) => {
                            const { badge, className, Icon } = getStatusBadge(app.status)
                            return (
                                <div key={app.id} className="bg-white rounded-lg shadow-lg p-8 hover:shadow-xl transition-shadow">
                                    {/* Application Header */}
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex-1">
                                            <h2 className="text-2xl font-bold text-gray-900 mb-1">
                                                {app.job.title}
                                            </h2>
                                            <p className="text-gray-600">
                                                {app.job.company.name} • {app.job.location}
                                            </p>
                                        </div>
                                        <div className={`px-4 py-2 rounded-full font-semibold text-sm ${className} flex items-center gap-2`}>
                                            <Icon size={16} />
                                            {badge}
                                        </div>
                                    </div>

                                    {/* Application Details Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 pb-6 border-b border-gray-200">
                                        <div className="flex items-start gap-3">
                                            <Calendar size={18} className="text-gray-400 mt-1" />
                                            <div>
                                                <p className="text-xs text-gray-500 font-semibold mb-1">APPLIED</p>
                                                <p className="text-gray-900 font-semibold">
                                                    {new Date(app.created_at).toLocaleDateString()}
                                                </p>
                                            </div>
                                        </div>

                                        {app.cover_letter && (
                                            <div className="flex items-start gap-3">
                                                <FileText size={18} className="text-gray-400 mt-1" />
                                                <div>
                                                    <p className="text-xs text-gray-500 font-semibold mb-1">COVER LETTER</p>
                                                    <p className="text-gray-900 font-semibold">Submitted</p>
                                                </div>
                                            </div>
                                        )}

                                        {app.resume_file && (
                                            <div className="flex items-start gap-3">
                                                <FileText size={18} className="text-gray-400 mt-1" />
                                                <div>
                                                    <p className="text-xs text-gray-500 font-semibold mb-1">RESUME</p>
                                                    <a
                                                        href={app.resume_file}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="text-indigo-600 hover:text-indigo-700 font-semibold underline"
                                                    >
                                                        View →
                                                    </a>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Cover Letter Preview */}
                                    {app.cover_letter && (
                                        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                            <p className="text-xs text-gray-600 font-semibold mb-2">COVER LETTER</p>
                                            <p className="text-gray-700 text-sm line-clamp-3">{app.cover_letter}</p>
                                        </div>
                                    )}

                                    {/* Status-specific Message */}
                                    {app.status === 'shortlisted' && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-800">
                                            <p className="font-semibold">Great news! 🎉</p>
                                            <p className="text-sm">Your application has been shortlisted. The employer may contact you soon!</p>
                                        </div>
                                    )}

                                    {app.status === 'rejected' && (
                                        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                                            <p className="text-sm">Unfortunately, your application was not selected for this position.</p>
                                        </div>
                                    )}

                                    {app.status === 'hired' && (
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-800">
                                            <p className="font-semibold">Congratulations! 🎉</p>
                                            <p className="text-sm">You have been hired! The employer will be in touch with next steps.</p>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}
