// Company API endpoints - Django backend integration
// Backend contract: http://192.168.1.40:8000/api/v1/company/

import api from '@/lib/api-client'
import { USE_MOCK_API } from '@/lib/api/config'
import type { Company } from '@/lib/types/company'

// Mock company data for development
const mockCompanyProfile = {
    id: 1,
    name: 'Tech Innovations Inc.',
    email: 'contact@techinnovations.com',
    phone: '+1-555-0100',
    website: 'https://techinnovations.com',
    industry: 'Technology',
    companySize: '51-200',
    founded_year: 2015,
    location: 'San Francisco, CA',
    city: 'San Francisco',
    country: 'United States',
    about: 'We are a leading technology company specializing in innovative solutions.',
    logo: 'https://via.placeholder.com/200?text=Tech+Innovations',
    socialLinks: {
        linkedin: 'https://linkedin.com/company/tech-innovations',
        twitter: 'https://twitter.com/techinnovations',
    },
}

export const companyApi = {
    /**
     * GET /company/ - List all companies with pagination
     */
    async getAll(params?: { page?: number; limit?: number }) {
        if (USE_MOCK_API) {
            console.log('📦 Using MOCK data for getAll')
            return { items: [mockCompanyProfile], total: 1 }
        }
        const response = await api.get('/company/', { params })
        return response.data
    },

    /**
     * GET /company/{id}/ - Get company by ID
     */
    async getById(id: string | number) {
        if (USE_MOCK_API) {
            console.log('📦 Using MOCK data for getById')
            return mockCompanyProfile
        }
        const response = await api.get(`/company/${id}/`)
        return response.data
    },

    /**
     * POST /company/ - Create new company
     */
    async create(data: {
        name: string
        description?: string
        email: string
        phone: string
        website?: string
        address?: string
        city?: string
        country?: string
        industry?: string
        company_size?: string
        founded_year?: number
    }) {
        if (USE_MOCK_API) {
            console.log('📦 Using MOCK data for create')
            return { ...mockCompanyProfile, ...data }
        }
        const response = await api.post('/company/', data)
        return response.data
    },

    /**
     * PUT/PATCH /company/{id}/ - Update company
     */
    async update(id: string | number, data: Record<string, unknown>) {
        if (USE_MOCK_API) {
            console.log('📦 Using MOCK data for update')
            return { ...mockCompanyProfile, ...data }
        }
        const response = await api.patch(`/company/${id}/`, data)
        return response.data
    },

    /**
     * DELETE /company/{id}/ - Delete company
     */
    async delete(id: string | number) {
        if (USE_MOCK_API) {
            console.log('📦 Using MOCK data for delete')
            return { success: true }
        }
        const response = await api.delete(`/company/${id}/`)
        return response.data
    },

    /**
     * GET /company/my_company/ - Get current user's company
     * 🔴 IMPORTANT: For NEW users, always try backend FIRST
     * Backend will return 404 if no company exists (show empty form)
     */
    async getMyCompany() {
        // 🔄 ALWAYS TRY BACKEND FIRST for real user data
        try {
            console.log('🔄 [NEW USER FLOW] Fetching company profile from backend GET /company/my_company/')
            const response = await api.get('/company/my_company/')
            console.log('✅ Backend returned company data:', response.data)
            return response.data
        } catch (error: any) {
            const status = error?.response?.status

            // 404 = No company profile yet (new user) - return empty object, don't throw
            if (status === 404) {
                console.log('📭 Backend returned 404 - New user with no company profile yet')
                console.log('📝 Showing empty form for new user to fill')
                return {} as Partial<Company>
            }

            // 401 = Not authenticated or token expired
            if (status === 401) {
                console.log('❌ Backend returned 401 - Not authenticated')
                console.log('🔐 Check if tokens are valid')
            }

            // Other errors - log and throw
            console.error('🔴 Company API getMyCompany error:', {
                status: error?.response?.status,
                statusText: error?.response?.statusText,
                data: error?.response?.data,
                message: error?.message,
            })
            throw error
        }
    },

    /**
     * PATCH /company/my_company/ - Update current user's company
     * 🔴 IMPORTANT: For NEW users creating company profile, this creates the company
     */
    async updateMyCompany(data: Record<string, any>) {
        // 🔄 ALWAYS CALL BACKEND - either create (POST) or update (PATCH)
        try {
            console.log('🔄 [SAVE COMPANY] Calling PATCH /company/my_company/')
            console.log('📤 Request payload:', JSON.stringify(data, null, 2))
            console.log('🔗 Full URL:', `${api.defaults.baseURL}/company/my_company/`)
            console.log('🔗 Token check:', localStorage.getItem('accessToken')?.substring(0, 30) + '...')

            const response = await api.patch('/company/my_company/', data)

            if (!response) {
                throw new Error('No response from server');
            }

            console.log('✅ Full response object:', response)
            console.log('✅ Response status:', response.status)
            console.log('✅ Response data:', response.data)

            return response.data
        } catch (error: any) {
            console.log('='.repeat(60));
            console.log('🔴 updateMyCompany ERROR');
            console.log('='.repeat(60));

            // Safely log error - don't access undefined properties
            console.log('Error caught:', error?.message || String(error));
            console.log('Status:', error?.response?.status);
            console.log('Response data:', error?.response?.data);

            console.log('='.repeat(60));

            // Safely extract error message - NO undefined property access
            let errorMsg = 'Failed to update company';

            try {
                // Check if we have a response from server
                if (error && error.response && error.response.data) {
                    const data = error.response.data;
                    if (typeof data === 'string') {
                        errorMsg = data;
                    } else if (data && typeof data === 'object') {
                        // Check specific fields first
                        if (data.website && Array.isArray(data.website)) {
                            errorMsg = `Website: ${data.website[0]}`;
                        } else if (data.detail) {
                            errorMsg = data.detail;
                        } else if (data.message) {
                            errorMsg = data.message;
                        } else {
                            // Try to extract any error message
                            const firstKey = Object.keys(data)[0]
                            const firstValue = data[firstKey]
                            if (Array.isArray(firstValue) && firstValue.length > 0) {
                                errorMsg = `${firstKey}: ${firstValue[0]}`;
                            } else if (typeof firstValue === 'string') {
                                errorMsg = `${firstKey}: ${firstValue}`;
                            }
                        }
                    }
                }
            } catch (e) {
                // If anything fails, use generic message
                console.warn('Could not extract error details:', e);
            }

            throw new Error(errorMsg)
        }
    },

    /**
     * POST /company/my_company/upload_logo/ - Upload current user's company logo
     * Backend expects: Field name = 'logo', Content-Type = multipart/form-data
     */
    async uploadLogo(file: File) {
        try {
            const formData = new FormData()
            // ✅ Backend expects 'logo' field name (NOT 'file')
            formData.append('logo', file)

            console.log('🔄 Uploading logo...')
            console.log('📤 Endpoint: POST /company/my_company/upload_logo/')
            console.log('📤 Field name: "logo"')
            console.log('📤 File:', { name: file.name, size: file.size, type: file.type })
            console.log('📤 FormData fields:', Array.from(formData.entries()).map(([k, v]) => `${k}: ${(v as File).name || v}`))

            // Don't set Content-Type manually - let axios auto-set it with proper boundary
            const response = await api.post('/company/my_company/upload_logo/', formData)

            console.log('✅ Logo upload successful!')
            console.log('✅ Response:', response.data)
            return response.data
        } catch (error: any) {
            console.log('='.repeat(60))
            console.log('🔴 Logo Upload Error')
            console.log('='.repeat(60))

            const status = error?.response?.status
            const data = error?.response?.data

            // Better error extraction
            let errorMsg = 'Logo upload failed'
            if (status === 401) {
                errorMsg = '❌ Not authenticated - Check if token is valid'
            } else if (status === 400) {
                errorMsg = `❌ Bad Request - Backend says: ${data?.message || data?.detail || JSON.stringify(data)}`
            } else if (status === 404) {
                errorMsg = '❌ Logo endpoint not found (/company/my_company/upload_logo/)'
            } else {
                errorMsg = data?.message || data?.detail || data?.error || error?.message || 'Logo upload failed'
            }

            console.error('Status:', status)
            console.error('Error:', errorMsg)
            console.error('Full response:', data)
            console.log('='.repeat(60))

            throw new Error(errorMsg)
        }
    },
}
