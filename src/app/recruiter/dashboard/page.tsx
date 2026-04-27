'use client'

import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { BarChart3, Users, Briefcase, MessageSquare } from 'lucide-react'
import { AccessDenied } from '@/components/AccessDenied'

export default function RecruiterDashboard() {
    const { role } = useUserRole()
    const router = useRouter()

    if (role !== 'RECRUITER') {
        return <AccessDenied role={role} requiredRole="RECRUITER" message="Only recruiters can access this dashboard" />
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">Recruiter Dashboard</h1>
                    <p className="text-gray-600">Welcome! Manage your job postings and applicants</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Open Jobs</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">5</div>
                            </div>
                            <Briefcase className="w-12 h-12 text-blue-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Applicants</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">42</div>
                            </div>
                            <Users className="w-12 h-12 text-green-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Shortlisted</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">8</div>
                            </div>
                            <BarChart3 className="w-12 h-12 text-purple-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Interviews</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">3</div>
                            </div>
                            <MessageSquare className="w-12 h-12 text-orange-100" />
                        </div>
                    </div>
                </div>

                {/* Placeholder */}
                <div className="bg-blue-50 p-8 rounded-lg border-l-4 border-blue-600 mb-8">
                    <p className="text-blue-800 font-semibold mb-4">
                        🚀 Start managing your job postings and applications
                    </p>
                    <div className="flex gap-4">
                        <Link href="/recruiter/jobs" className="text-blue-600 hover:underline font-semibold">
                            → Post New Jobs →
                        </Link>
                        <span className="text-blue-600">•</span>
                        <Link href="/recruiter/applications" className="text-blue-600 hover:underline font-semibold">
                            → View Applications →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
