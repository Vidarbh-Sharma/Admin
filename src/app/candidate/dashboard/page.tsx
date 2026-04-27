'use client'

import { useUserRole } from '@/lib/hooks/useUserRole'
import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Briefcase, Heart, Calendar, TrendingUp } from 'lucide-react'

export default function CandidateDashboard() {
    const { role } = useUserRole()
    const router = useRouter()

    if (role !== 'CANDIDATE') {
        return (
            <div className="p-8 text-center">
                <p className="text-red-600 mb-4">Access denied. This page is for candidates only.</p>
                <Button onClick={() => router.push('/login')}>Back to Login</Button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold text-gray-900 mb-2">My Job Search</h1>
                    <p className="text-gray-600">Track your applications and manage your career</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Applications</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">12</div>
                            </div>
                            <Briefcase className="w-12 h-12 text-blue-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-green-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Saved Jobs</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">5</div>
                            </div>
                            <Heart className="w-12 h-12 text-green-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-purple-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Interview Invites</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">2</div>
                            </div>
                            <Calendar className="w-12 h-12 text-purple-100" />
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow border-l-4 border-orange-600">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Offers</p>
                                <div className="text-3xl font-bold text-gray-900 mt-1">1</div>
                            </div>
                            <TrendingUp className="w-12 h-12 text-orange-100" />
                        </div>
                    </div>
                </div>

                {/* Placeholder */}
                <div className="bg-blue-50 p-8 rounded-lg border-l-4 border-blue-600 mb-8">
                    <p className="text-blue-800 font-semibold mb-4">
                        🚀 Ready to find your next opportunity?
                    </p>
                    <div className="flex gap-4">
                        <Link href="/candidate/jobs" className="text-blue-600 hover:underline font-semibold">
                            → Search and Apply for Jobs →
                        </Link>
                        <Link href="/candidate/my-applications" className="text-blue-600 hover:underline font-semibold">
                            → View My Applications →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}
