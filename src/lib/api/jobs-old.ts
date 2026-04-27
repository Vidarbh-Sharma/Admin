// Jobs API endpoints - Django backend integration
// Backend contract: http://192.168.1.40:8000/api/v1/jobs/

import api from '@/lib/api-client'
import type { Job } from '../types/job'

export const jobsApi = {
  /**
   * GET /jobs/ - List all jobs with pagination
   */
  async getAll(page = 1, pageSize = 10) {
    const response = await api.get('/jobs/', {
      params: {
        page,
        page_size: pageSize,
      }
    })
    return response.data
  },

  /**
   * GET /jobs/<id>/ - Get job detail by ID (use raw ID: 123)
   */
  async getById(id: string | number) {
    const rawId = typeof id === 'string' && id.includes('-') ? id.split('-')[1] : id
    const response = await api.get(`/jobs/${rawId}/`)
    return response.data
  },

  /**
   * POST /jobs/ - Create new job
   */
  async create(data: any) {
    const response = await api.post('/jobs/', data)
    return response.data
  },

  /**
   * PUT /jobs/<id>/ - Update job (full update)
   */
  async update(id: string | number, data: any) {
    const rawId = typeof id === 'string' && id.includes('-') ? id.split('-')[1] : id
    const response = await api.put(`/jobs/${rawId}/`, data)
    return response.data
  },

  /**
   * DELETE /jobs/<id>/ - Delete job
   */
  async delete(id: string | number) {
    const rawId = typeof id === 'string' && id.includes('-') ? id.split('-')[1] : id
    const response = await api.delete(`/jobs/${rawId}/`)
    return response.data
    setStored(STORAGE_KEYS.SAVED_JOBS, saved.filter(s => s.jobId !== jobId))
  }

// Apply for job to backend
export const applyJob = async (jobId: number, data: any): Promise<Application> => {
    try {
      // Store application locally
      const apps = getStored<Application>(STORAGE_KEYS.APPLICATIONS)

      // Get job details from backend
      const jobResponse = await api.get(`/jobs/${jobId}/`)
      const job = jobResponse.data.data.job

      const newApp: Application = {
        id: Date.now(),
        jobId: jobId,
        jobTitle: job.title,
        company: '',
        appliedDate: new Date().toISOString(),
        status: 'Applied',
      }
      setStored(STORAGE_KEYS.APPLICATIONS, [...apps, newApp])
      return newApp
    } catch (error) {
      console.error('Failed to apply for job:', error)
      throw error
    }
  }

// Get user applications from localStorage
export const getApplications = async (): Promise<Application[]> => {
    return getStored<Application>(STORAGE_KEYS.APPLICATIONS)
  }

// Get recommended jobs
export const getRecommendedJobs = async (userSkills: string[] = []): Promise<Job[]> => {
    try {
      const response = await api.get('/jobs/', { params: { status: 'published', limit: 10 } })
      if (response.data.success) {
        // Return top jobs
        return (response.data.data.items || []).slice(0, 5)
      }
      return []
    } catch (error) {
      console.error('Failed to fetch recommended jobs:', error)
      return []
    }
  }