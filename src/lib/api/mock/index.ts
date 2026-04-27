import type { DashboardStats } from '@/lib/types/dashboard'
import type { Company } from '@/lib/types/company'
import type { Job, JobFilters, JobStatus } from '@/lib/types/job-employer'
import type { Applicant, ApplicationStatus } from '@/lib/types/applicant'
import { mockDashboardStats } from './dashboard.mock'
import { mockCompanyProfile } from './company.mock'
import { mockJobs } from './jobs.mock'
import { mockApplicants } from './applicants.mock'

/**
 * Mock API Service
 * Provides mock implementations of API calls for development/testing
 * When ready, switch to real API by using the actual api endpoints
 */

export const mockApi = {
    // Dashboard APIs
    dashboard: {
        getStats: async (): Promise<DashboardStats> => {
            // Simulate network delay
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(mockDashboardStats)
                }, 500)
            })
        },
    },

    // Company APIs
    company: {
        getMyCompany: async (): Promise<Company> => {
            // Simulate network delay
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve(mockCompanyProfile)
                }, 500)
            })
        },

        updateCompany: async (data: Partial<Company>): Promise<Company> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve({ ...mockCompanyProfile, ...data })
                }, 500)
            })
        },
    },

    // Jobs APIs
    jobs: {
        getAll: async (params?: JobFilters) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const page = params?.page || 1
                    const limit = params?.limit || 10
                    const startIndex = (page - 1) * limit
                    const endIndex = startIndex + limit

                    // Filter jobs if search or status provided
                    let filtered = mockJobs
                    if (params?.search) {
                        const search = params.search.toLowerCase()
                        filtered = filtered.filter(job =>
                            job.title.toLowerCase().includes(search) ||
                            job.description.toLowerCase().includes(search)
                        )
                    }
                    if (params?.status) {
                        filtered = filtered.filter(job => job.status === params.status)
                    }

                    const paginated = filtered.slice(startIndex, endIndex)
                    resolve({
                        jobs: paginated,
                        total: filtered.length,
                        pages: Math.ceil(filtered.length / limit),
                        currentPage: page,
                    })
                }, 500)
            })
        },

        getById: async (id: string): Promise<Job> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const job = mockJobs.find(j => j.id === id)
                    resolve(job || mockJobs[0])
                }, 500)
            })
        },

        deleteJob: async (): Promise<void> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    resolve()
                }, 500)
            })
        },

        updateStatus: async (id: string, status: JobStatus): Promise<Job> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const job = mockJobs.find(j => j.id === id)
                    if (job) {
                        resolve({ ...job, status })
                    }
                    resolve(mockJobs[0])
                }, 500)
            })
        },
    },

    // Applicants APIs
    applicants: {
        getAll: async (params?: {
            page?: number
            limit?: number
            status?: string
            jobId?: string | number
            search?: string
        }) => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const page = params?.page || 1
                    const limit = params?.limit || 10
                    const startIndex = (page - 1) * limit
                    const endIndex = startIndex + limit

                    // Filter applicants if search or status provided
                    let filtered = mockApplicants
                    if (params?.search) {
                        const search = params.search.toLowerCase()
                        // Search in candidate name or other fields
                        filtered = filtered.filter(app =>
                            app.cover_letter?.toLowerCase().includes(search) ||
                            app.employer_notes?.toLowerCase().includes(search)
                        )
                    }
                    if (params?.status && params.status !== 'all') {
                        filtered = filtered.filter(app => app.status === params.status)
                    }
                    if (params?.jobId) {
                        filtered = filtered.filter(app => String(app.job) === String(params.jobId))
                    }

                    const paginated = filtered.slice(startIndex, endIndex)
                    resolve({
                        applicants: paginated,
                        total: filtered.length,
                        pages: Math.ceil(filtered.length / limit),
                        currentPage: page,
                    })
                }, 500)
            })
        },

        getById: async (id: string | number): Promise<Applicant> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const applicant = mockApplicants.find(a => a.id === Number(id))
                    resolve(applicant || mockApplicants[0])
                }, 500)
            })
        },

        updateStatus: async (id: string | number, status: ApplicationStatus): Promise<Applicant> => {
            return new Promise((resolve) => {
                setTimeout(() => {
                    const applicant = mockApplicants.find(a => a.id === Number(id))
                    if (applicant) {
                        resolve({ ...applicant, status })
                    }
                    resolve(mockApplicants[0])
                }, 500)
            })
        },
    },
}
