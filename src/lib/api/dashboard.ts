// Dashboard API endpoints - Django backend integration
// Backend contract: http://192.168.1.40:8000/api/v1/dashboard/

import api from '@/lib/api-client'

export const dashboardApi = {
    /**
     * GET /dashboard/stats/ - Get dashboard statistics
     */
    async getStats() {
        try {
            console.log('🔄 Fetching dashboard stats from GET /dashboard/stats/')
            const response = await api.get('/dashboard/stats/')
            console.log('✅ Dashboard stats response:', {
                totalActiveJobs: response.data?.totalActiveJobs,
                totalApplicants: response.data?.totalApplicants,
                newApplicants: response.data?.newApplicants,
                totalViews: response.data?.totalViews,
            })
            return response.data
        } catch (error: any) {
            console.error('🔴 Dashboard API error:', {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                message: error.message,
            })
            throw error
        }
    },
}
