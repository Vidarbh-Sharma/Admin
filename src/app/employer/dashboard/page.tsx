'use client'

import React, { useEffect, useState } from 'react'
import {
  Briefcase, Users, Eye, ArrowRight, Building2, Globe, MapPin
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { dashboardApi } from '@/lib/api/dashboard'
import { companyApi } from '@/lib/api/company'
import type { DashboardStats } from '@/lib/types/dashboard'
import type { Job, Application } from '@/lib/types/job'
import type { Company } from '@/lib/types/company'
import { useUserRole } from '@/lib/hooks/useUserRole'

interface StatConfig {
  label: string
  icon: React.ReactNode
  color: string
  bgColor: string
}

const statConfigs: Record<'total_active_jobs' | 'total_applicants' | 'new_this_week' | 'total_views', StatConfig> = {
  total_active_jobs: {
    label: 'Active Jobs',
    icon: <Briefcase size={24} />,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
  total_applicants: {
    label: 'Total Applicants',
    icon: <Users size={24} />,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
  new_this_week: {
    label: 'New This Week',
    icon: <Briefcase size={24} />,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
  total_views: {
    label: 'Total Views',
    icon: <Eye size={24} />,
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
}

export default function DashboardPage() {
  const router = useRouter()
  const { role } = useUserRole()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [company, setCompany] = useState<Company | null>(null)
  const [recentJobs, setRecentJobs] = useState<Job[]>([])
  const [recentApplicants, setRecentApplicants] = useState<Application[]>([])

  // Role check - redirect if not COMPANY_ADMIN
  useEffect(() => {
    if (role && role !== 'COMPANY_ADMIN') {
      router.push('/employer')
    }
  }, [role, router])

  // Load dashboard data
  useEffect(() => {
    // Load mock dashboard stats
    import('@/lib/api/mock/dashboard.mock').then(({ mockDashboardStats }) => {
      setStats(mockDashboardStats)
      setRecentJobs(mockDashboardStats.recent_jobs?.slice(0, 5) || [])
      setRecentApplicants(mockDashboardStats.recent_applicants?.slice(0, 5) || [])
    })

    // Load real company profile from backend
    companyApi.getMyCompany()
      .then(setCompany)
      .catch(() => {
        // Fallback if backend fails
        import('@/lib/api/mock').then(({ mockApi }) => {
          mockApi.company.getMyCompany().then(setCompany)
        })
      })
  }, [])

  const statsData = stats || {
    total_active_jobs: 8,
    total_applicants: 124,
    new_this_week: 24,
    total_views: 3452,
    recent_jobs: [] as Job[],
    recent_applicants: [] as Application[],
  }

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto animate-in fade-in duration-700">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl font-black text-gray-900 tracking-tighter">
            Welcome Back
          </h1>
          <p className="text-gray-500 font-medium mt-2">
            Here&apos;s what&apos;s happening with your jobs today.
          </p>
        </div>
        <Button className="bg-indigo-600 rounded-2xl h-12 px-6 font-bold self-start md:self-auto text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200" asChild>
          <Link href="/employer/jobs/new">+ Post New Job</Link>
        </Button>
      </div>

      {/* Company Info Card */}
      {company && (
        <Card className="rounded-3xl border-0 bg-gradient-to-br from-blue-50 to-indigo-50 shadow-sm overflow-hidden">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Company Logo */}
              <div className="flex-shrink-0">
                {company.logo ? (
                  <Image
                    src={company.logo}
                    alt={company.name}
                    width={80}
                    height={80}
                    className="rounded-2xl object-cover w-20 h-20 md:w-24 md:h-24"
                  />
                ) : (
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-indigo-600 flex items-center justify-center">
                    <Building2 className="text-white" size={40} />
                  </div>
                )}
              </div>

              {/* Company Details */}
              <div className="flex-1 space-y-3">
                <div>
                  <h2 className="text-2xl md:text-3xl font-black text-gray-900">{company.name}</h2>
                  {company.industry && (
                    <p className="text-sm text-gray-600 mt-1">{company.industry}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  {company.website && (
                    <div className="flex items-center gap-2 text-gray-400">
                      <Globe size={16} className="text-gray-400" />
                      <span className="cursor-not-allowed truncate">
                        {company.website.replace(/https?:\/\//, '')}
                      </span>
                    </div>
                  )}

                  {(company.city || company.country) && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin size={16} className="text-indigo-600" />
                      <span>{[company.city, company.country].filter(Boolean).join(', ')}</span>
                    </div>
                  )}

                  {company.company_size && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <Users size={16} className="text-indigo-600" />
                      <span>{company.company_size}</span>
                    </div>
                  )}

                  {company.phone && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <span className="text-xs font-medium">{company.phone}</span>
                    </div>
                  )}
                </div>

                {company.description && (
                  <p className="text-sm text-gray-700 mt-3 line-clamp-2">{company.description}</p>
                )}
              </div>

              {/* Edit Link */}
              <div className="flex-shrink-0 flex items-start">
                <Button variant="outline" className="rounded-xl border-indigo-200 text-indigo-600 hover:bg-indigo-50 transition-colors" asChild>
                  <Link href="/employer/company">Edit Profile</Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stat Cards - 2x2 Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {(Object.keys(statConfigs) as Array<'total_active_jobs' | 'total_applicants' | 'new_this_week' | 'total_views'>).map((key) => {
          const config = statConfigs[key]
          const value = statsData[key as keyof typeof statsData] as number

          return (
            <Card key={key} className="rounded-3xl border-0 bg-indigo-700 shadow-sm hover:shadow-lg hover:border-indigo-500 transition-all overflow-hidden border-indigo-600">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-start justify-between mb-6">
                  <div className={`p-3 rounded-2xl bg-indigo-600 border border-indigo-500`}>
                    <div className="text-white">{config.icon}</div>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-sm text-indigo-200 font-medium uppercase tracking-widest">{config.label}</p>
                  <h3 className="text-4xl md:text-5xl font-black text-white">{value}</h3>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Jobs */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-gray-900">Recent Jobs</h2>
            <Link href="/employer/jobs" className="text-indigo-600 hover:text-indigo-700 transition-colors text-sm font-bold">View All →</Link>
          </div>

          <div className="space-y-3">
            {recentJobs.length > 0 ? (
              recentJobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/employer/jobs/${job.id}`}
                  className="block p-4 bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-lg hover:bg-indigo-50 transition-all group"
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-500 text-sm truncate">{job.title}</h3>
                      <p className="text-xs text-gray-400 mt-1">{job.location}</p>
                    </div>
                    <span className={`text-xs font-bold px-2 py-1 rounded-full whitespace-nowrap ${job.status === 'published' ? 'bg-green-100 text-green-700' :
                      job.status === 'draft' ? 'bg-gray-100 text-gray-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                      {job.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-3 text-xs text-gray-600">
                    <span>{job.applications_count} applicants</span>
                    <span>{job.views_count} views</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-gray-100 text-center">
                <p className="text-gray-500 text-sm font-medium">No recent jobs</p>
                <Button className="mt-4 bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200" asChild>
                  <Link href="/employer/jobs/new">Post Your First Job</Link>
                </Button>
              </div>
            )}
          </div>

          <Button variant="outline" className="w-full rounded-2xl border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-bold" asChild>
            <Link href="/employer/jobs">View All Jobs <ArrowRight size={16} className="ml-2" /></Link>
          </Button>
        </div>

        {/* Recent Applicants */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black text-gray-900">Recent Applicants</h2>
            <Link href="/employer/applicants" className="text-indigo-600 hover:text-indigo-700 transition-colors text-sm font-bold">View All →</Link>
          </div>

          <div className="space-y-3">
            {recentApplicants.length > 0 ? (
              recentApplicants.map((applicant) => (
                <Link
                  key={applicant.id}
                  href={`/employer/applicants/${applicant.id}`}
                  className="block p-4 bg-white rounded-2xl border border-gray-200 hover:border-indigo-300 hover:shadow-lg hover:bg-indigo-50 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 font-bold text-xs">
                      C
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-gray-500 text-sm truncate">Candidate #{applicant.id}</h3>
                      <p className="text-xs text-gray-400 truncate">Job Application</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center mt-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${applicant.status === 'applied' ? 'bg-blue-100 text-blue-700' :
                      applicant.status === 'shortlisted' ? 'bg-purple-100 text-purple-700' :
                        applicant.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          applicant.status === 'rejected' ? 'bg-red-100 text-red-700' :
                            'bg-gray-100 text-gray-700'
                      }`}>
                      {applicant.status}
                    </span>
                    <span className="text-xs text-gray-500">{new Date(applicant.applied_at).toLocaleDateString()}</span>
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-8 bg-white rounded-2xl border border-indigo-100 text-center">
                <p className="text-gray-500 text-sm font-medium">No applicants yet</p>
              </div>
            )}
          </div>

          <Button variant="outline" className="w-full rounded-2xl border-indigo-200 text-indigo-600 hover:bg-indigo-50 font-bold" asChild>
            <Link href="/employer/applicants">View All Applicants <ArrowRight size={16} className="ml-2" /></Link>
          </Button>
        </div>
      </div>

      {/* Quick Actions */}
      <Card className="rounded-3xl border-0 bg-gradient-to-br from-indigo-600 to-blue-600 text-white overflow-hidden shadow-lg">
        <CardContent className="p-8 md:p-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div>
              <h3 className="text-2xl font-black mb-2">Ready to post?</h3>
              <p className="text-indigo-100 text-sm">Reach thousands of qualified candidates</p>
            </div>
            <div className="md:col-span-2 flex gap-3">
              <Button className="bg-white text-indigo-600 font-bold rounded-xl h-12 px-6 hover:bg-gray-100 transition-colors" asChild>
                <Link href="/employer/jobs/new">Post a Job</Link>
              </Button>
              <Button variant="outline" className="border-white text-white hover:bg-white/20 font-bold rounded-xl h-12 px-6 transition-colors" asChild>
                <Link href="/employer/applicants">Review Applicants</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}