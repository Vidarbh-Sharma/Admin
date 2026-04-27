// 📚 API Integration Guide - Ready to Use!
// This guide shows you exactly how to use all the backend APIs in your frontend

/**
 * ✅ STEP 1: SETUP (Already Done!)
 * 
 * Your api-client.ts is configured:
 * - Base URL: http://localhost:8000/api/v1
 * - JWT Token: Automatically added to all requests
 * - Error handling: Auto-redirects to login on 401
 * 
 * Environment: .env.local → NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
 */

// ============================================
// 🔐 AUTHENTICATION EXAMPLES
// ============================================

import { registerUser, loginUser, getCurrentUser } from '@/lib/apis/auth'

// Example 1: User Registration
async function handleRegister() {
    try {
        const response = await registerUser({
            email: 'employer@company.com',
            password: 'SecurePass123!',
            password_confirm: 'SecurePass123!',
            full_name: 'John Employer',
            phone_number: '+1 (555) 123-4567',
            account_type: 'COMPANY',
            company_name: 'Tech Corp',
        })

        if (response.success) {
            // Store tokens
            localStorage.setItem('accessToken', response.data.access_token)
            localStorage.setItem('refreshToken', response.data.refresh_token)
            // Redirect to employer dashboard
            window.location.href = '/employer/dashboard'
        }
    } catch (error) {
        console.error('Registration failed:', error)
    }
}

// Example 2: User Login
async function handleLogin() {
    try {
        const response = await loginUser('employer@company.com', 'SecurePass123!')

        if (response.success) {
            localStorage.setItem('accessToken', response.data.access_token)
            localStorage.setItem('refreshToken', response.data.refresh_token)
            window.location.href = '/employer/dashboard'
        }
    } catch (error) {
        console.error('Login failed:', error)
    }
}

// Example 3: Get Current User
async function handleGetUser() {
    try {
        const response = await getCurrentUser()
        console.log('Current user:', response.data.user)
    } catch (error) {
        console.error('Failed to get user:', error)
    }
}

// ============================================
// 🏢 COMPANY API EXAMPLES
// ============================================

import { companyApi } from '@/lib/api/company'

// Example 1: Get Company Profile
async function getCompanyInfo() {
    try {
        const response = await companyApi.get()
        console.log('Company:', response.data.company)
        // response.data = { company: {...} }
    } catch (error) {
        console.error('Failed to fetch company:', error)
    }
}

// Example 2: Update Company Profile
async function updateCompanyInfo() {
    try {
        const response = await companyApi.update({
            name: 'Tech Solutions Inc',
            phone: '+1 (555) 123-4567',
            industry: 'Technology',
            company_size: '11-50',
            founded_year: 2015,
            website: 'https://techsolutions.com',
            location: 'San Francisco, CA',
            about: 'We are a leading tech company...',
            social_links: {
                linkedin: 'https://linkedin.com/company/techsolutions',
            },
        })
        console.log('Company updated:', response.data)
    } catch (error) {
        console.error('Failed to update company:', error)
    }
}

// Example 3: Upload Company Logo
async function uploadCompanyLogo() {
    try {
        const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement
        const file = fileInput?.files?.[0]

        if (!file) {
            console.error('No file selected')
            return
        }

        const response = await companyApi.uploadLogo(file)
        console.log('Logo uploaded:', response.data.logo_url)
    } catch (error) {
        console.error('Failed to upload logo:', error)
    }
}

// Example 4: Get Company Completion Status
async function getCompanyCompletion() {
    try {
        const response = await companyApi.getCompletion()
        console.log('Completion:', response.data.completion_percentage)
        // response.data = { completion_percentage: 75 }
    } catch (error) {
        console.error('Failed to get completion:', error)
    }
}

// ============================================
// 💼 JOBS API EXAMPLES
// ============================================

import { jobsApi } from '@/lib/api/jobs-employer'

// Example 1: List All Jobs
async function getJobsList() {
    try {
        const response = await jobsApi.getAll({
            status: 'published',
            job_type: 'full-time',
            page: 1,
            limit: 10,
        })

        console.log('Jobs:', response.data.items)
        console.log('Total:', response.data.total)
        console.log('Pages:', response.data.pages)
    } catch (error) {
        console.error('Failed to fetch jobs:', error)
    }
}

// Example 2: Create New Job
async function createJob() {
    try {
        const response = await jobsApi.create({
            title: 'Senior Frontend Engineer',
            description: 'We are looking for an experienced frontend engineer...',
            responsibilities: '- Build React components\n- Optimize performance\n- Code reviews',
            requirements: '- 5+ years React experience\n- TypeScript knowledge',
            nice_to_have: '- Next.js experience\n- Design systems knowledge',
            job_type: 'full-time',
            work_mode: 'hybrid',
            location: 'San Francisco, CA',
            salary_min: 120000,
            salary_max: 180000,
            currency: 'USD',
            show_salary: true,
            openings: 2,
            application_deadline: '2024-12-31T23:59:59Z',
        })

        console.log('Job created:', response.data.job)
    } catch (error) {
        console.error('Failed to create job:', error)
    }
}

// Example 3: Get Job Detail
async function getJobDetail(jobId: string) {
    try {
        const response = await jobsApi.getById(jobId)
        console.log('Job:', response.data.job)
    } catch (error) {
        console.error('Failed to fetch job:', error)
    }
}

// Example 4: Update Job
async function updateJob(jobId: string) {
    try {
        const response = await jobsApi.update(jobId, {
            title: 'Senior Frontend Engineer (Updated)',
            description: 'Updated description...',
            salary_min: 130000,
            salary_max: 190000,
        })
        console.log('Job updated:', response.data.job)
    } catch (error) {
        console.error('Failed to update job:', error)
    }
}

// Example 5: Update Job Status
async function publishJob(jobId: string) {
    try {
        const response = await jobsApi.updateStatus(jobId, 'published')
        console.log('Job published:', response.data.job)
    } catch (error) {
        console.error('Failed to publish job:', error)
    }
}

// Example 6: Delete Job
async function deleteJob(jobId: string) {
    try {
        const response = await jobsApi.delete(jobId)
        console.log('Job deleted:', response.data.message)
    } catch (error) {
        console.error('Failed to delete job:', error)
    }
}

// ============================================
// 👤 APPLICANTS API EXAMPLES
// ============================================

import { applicantsApi } from '@/lib/api/applicants'

// Example 1: List All Applicants
async function getApplicantsList() {
    try {
        const response = await applicantsApi.getAll({
            status: 'new',
            page: 1,
            limit: 20,
        })

        console.log('Applicants:', response.data.items)
        console.log('Total:', response.data.total)
    } catch (error) {
        console.error('Failed to fetch applicants:', error)
    }
}

// Example 2: Get Applicant Detail
async function getApplicantDetail(applicantId: string) {
    try {
        const response = await applicantsApi.getById(applicantId)
        console.log('Applicant:', response.data.applicant)
    } catch (error) {
        console.error('Failed to fetch applicant:', error)
    }
}

// Example 3: Get Applicants for Specific Job
async function getJobApplicants(jobId: string) {
    try {
        const response = await applicantsApi.getByJobId(jobId, {
            status: 'new',
            page: 1,
        })

        console.log('Applicants for job:', response.data.items)
    } catch (error) {
        console.error('Failed to fetch job applicants:', error)
    }
}

// Example 4: Update Applicant Status
async function updateApplicantStatus(applicantId: string) {
    try {
        const response = await applicantsApi.updateStatus(applicantId, 'shortlisted')
        console.log('Status updated:', response.data.applicant)
    } catch (error) {
        console.error('Failed to update status:', error)
    }
}

// Example 5: Add Notes to Applicant
async function addApplicantNotes(applicantId: string) {
    try {
        const response = await applicantsApi.updateNotes(
            applicantId,
            'Great candidate, schedule technical interview for next week'
        )
        console.log('Notes updated:', response.data.applicant)
    } catch (error) {
        console.error('Failed to add notes:', error)
    }
}

// ============================================
// 📊 DASHBOARD API EXAMPLES
// ============================================

import { dashboardApi } from '@/lib/api/dashboard'

// Example: Get Dashboard Stats
async function getDashboardStats() {
    try {
        const response = await dashboardApi.getStats()
        console.log('Dashboard stats:', response.data)
        // response.data contains: {
        //   total_jobs: number,
        //   total_applicants: number,
        //   new_applications: number,
        //   ...
        // }
    } catch (error) {
        console.error('Failed to fetch stats:', error)
    }
}

// ============================================
// 🔔 NOTIFICATIONS API EXAMPLES
// ============================================

import { notificationsApi } from '@/lib/api/notifications'

// Example 1: List Notifications
async function getNotifications() {
    try {
        const response = await notificationsApi.getAll({
            is_read: false,
            page: 1,
            limit: 10,
        })

        console.log('Notifications:', response.data.items)
    } catch (error) {
        console.error('Failed to fetch notifications:', error)
    }
}

// Example 2: Mark Notification as Read
async function markNotificationRead(notificationId: string) {
    try {
        const response = await notificationsApi.markAsRead(notificationId)
        console.log('Marked as read:', response.data)
    } catch (error) {
        console.error('Failed to mark as read:', error)
    }
}

// Example 3: Mark All Notifications as Read
async function markAllNotificationsRead() {
    try {
        const response = await notificationsApi.markAllAsRead()
        console.log('All marked as read:', response.data)
    } catch (error) {
        console.error('Failed to mark all as read:', error)
    }
}

// ============================================
// 🎯 HOW TO USE IN REACT COMPONENTS
// ============================================

import { useEffect, useState } from 'react'

export function JobListComponent() {
    const [jobs, setJobs] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                setLoading(true)
                const response = await jobsApi.getAll({ page: 1, limit: 10 })
                setJobs(response.data.items)
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        fetchJobs()
    }, [])

    if (loading) return <div>Loading...</div>
    if (error) return <div>Error: { error } </div>

    return (
        <div>
        {
            jobs.map(job => (
                <div key= { job.id } >
                <h3>{ job.title } </h3>
                < p > { job.description } </p>
                </div>
            ))
        }
        </div>
    )
}

// ============================================
// ❌ ERROR HANDLING (Important!)
// ============================================

async function handleWithErrorBoundary() {
    try {
        const response = await jobsApi.getAll()

        if (!response.success) {
            throw new Error(response.message || 'API error')
        }

        return response.data
    } catch (error) {
        // Network error
        if (error.response?.status === 401) {
            // Token expired - redirect to login
            window.location.href = '/login'
        }

        if (error.response?.status === 403) {
            // Permission denied
            console.error('You do not have permission')
        }

        if (error.response?.status === 404) {
            // Resource not found
            console.error('Resource not found')
        }

        throw error
    }
}

// ============================================
// 🚀 QUICK START CHECKLIST
// ============================================

/*
✅ 1. Make sure Django backend is running:
   python manage.py runserver 0.0.0.0:8000

✅ 2. Check .env.local has correct API URL:
   NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

✅ 3. Start your Next.js frontend:
   npm run dev

✅ 4. Test with curl or Postman first:
   curl -X GET http://192.168.1.40:8000/api/v1/jobs/ \
     -H "Authorization: Bearer YOUR_TOKEN"

✅ 5. Use the examples above in your components

✅ 6. All API calls now use REAL backend data!
*/

/**
 * 📝 IMPORTANT NOTES
 * 
 * Field Names: Always use snake_case (full_name, not firstName)
 * 
 * Response Format: All endpoints return:
 * {
 *   success: boolean,
 *   data: {...},
 *   message?: string
 * }
 * 
 * Pagination: All list endpoints:
 * {
 *   success: true,
 *   data: {
 *     items: [],
 *     total: number,
 *     page: number,
 *     pages: number
 *   }
 * }
 * 
 * Token Expiry:
 * - Access token: 1 hour
 * - Refresh token: 30 days
 * - 401 response = token expired, auto-redirect to login
 */
