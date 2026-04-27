// src/apis/job.ts
// Job Management API - Django Backend Integration
// Base URL: http://192.168.1.40:8000/api/v1

import api from "@/lib/api-client";

/**
 * ==================== JOBS API ====================
 */

/**
 * GET /jobs/ - List all jobs (with filters)
 * Query params:
 * - status: draft|published|paused|expired
 * - job_type: full-time|part-time|contract|temporary
 * - experience_level: entry|mid|senior|executive
 * - is_remote: true|false
 * - search: keyword search
 * - ordering: created_at|-created_at|published_at|-published_at|views_count|-views_count
 * - page: page number
 * - page_size: items per page (default 10)
 */
export const getJobsList = async (filters?: {
    status?: string;
    job_type?: string;
    experience_level?: string;
    is_remote?: boolean;
    search?: string;
    ordering?: string;
    page?: number;
    page_size?: number;
}) => {
    try {
        console.log('📋 Fetching jobs list...');

        const response = await api.get("/jobs/", { params: filters });

        console.log('API Response:', response.data);

        // Backend returns data in different structures - handle both
        const jobsData = response.data?.data || response.data;
        const itemsList = jobsData?.items || jobsData;

        console.log('✅ Jobs list fetched:', Array.isArray(itemsList) ? itemsList.length : 0, 'jobs');

        return {
            success: true,
            data: {
                items: Array.isArray(itemsList) ? itemsList : [],
                pagination: jobsData?.pagination || { count: Array.isArray(itemsList) ? itemsList.length : 0, total_pages: 1 }
            },
            status: response.status
        };
    } catch (error: any) {
        console.error('❌ Get jobs list error:');
        console.error('   Error message:', error?.message);
        console.error('   Response status:', error?.response?.status);
        console.error('   Response data:', error?.response?.data);
        console.error('   Full error:', error);

        return {
            success: false,
            message: error?.response?.data?.detail || error?.response?.data?.message || error?.message || 'Failed to fetch jobs',
            status: error?.response?.status
        };
    }
};

/**
 * GET /jobs/{job_id}/ - Get single job details
 */
export const getJobDetail = async (jobId: number | string) => {
    try {
        console.log(`📖 Fetching job ${jobId}...`);

        const response = await api.get(`/jobs/${jobId}/`);

        console.log('✅ Job detail fetched:', response.data.title);
        return {
            success: true,
            data: response.data,
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Get job ${jobId} error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to fetch job details',
            status: error.response?.status
        };
    }
};

/**
 * POST /jobs/ - Create new job
 */
export const createJob = async (jobData: {
    title: string;
    description: string;
    company?: number; // Optional - backend uses authenticated user's company
    job_type: 'full-time' | 'part-time' | 'contract' | 'temporary';
    location: string;
    is_remote?: boolean;
    salary_min?: number;
    salary_max?: number;
    currency?: string;
    experience_level: 'entry' | 'mid' | 'senior' | 'executive';
    required_skills?: string[];
    qualifications?: string;
    status?: 'draft' | 'published';
    expires_at?: string; // ISO datetime
}) => {
    try {
        console.log('✍️ Creating job:', jobData.title);

        const response = await api.post("/jobs/", jobData);

        console.log('✅ Job created:', response.data.id);
        return {
            success: true,
            data: response.data,
            message: 'Job created successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error('❌ Create job error:', error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to create job',
            errors: error.response?.data,
            status: error.response?.status
        };
    }
};

/**
 * PUT /jobs/{job_id}/ - Update entire job (full update)
 */
export const updateJobFull = async (jobId: number | string, jobData: any) => {
    try {
        console.log(`✏️ Updating job ${jobId} (full)...`, jobData);

        const response = await api.put(`/jobs/${jobId}/`, jobData);

        console.log('✅ Job updated - Response:', response.data);

        // Handle both response structures
        const updatedData = response.data?.data || response.data;

        return {
            success: true,
            data: updatedData,
            message: 'Job updated successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Update job ${jobId} error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || error.response?.data?.message || 'Failed to update job',
            errors: error.response?.data,
            status: error.response?.status
        };
    }
};

/**
 * PATCH /jobs/{job_id}/ - Partial update job
 */
export const updateJobPartial = async (
    jobId: number | string,
    partialData: {
        status?: string;
        title?: string;
        description?: string;
        salary_min?: number;
        salary_max?: number;
        location?: string;
        // ... any other field to update
        [key: string]: any;
    }
) => {
    try {
        console.log(`✏️ Patching job ${jobId}...`, Object.keys(partialData));

        const response = await api.patch(`/jobs/${jobId}/`, partialData);

        console.log('✅ Job patched:', response.data.id);
        return {
            success: true,
            data: response.data,
            message: 'Job updated successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Patch job ${jobId} error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to update job',
            errors: error.response?.data,
            status: error.response?.status
        };
    }
};

/**
 * DELETE /jobs/{job_id}/ - Delete job
 */
export const deleteJob = async (jobId: number | string) => {
    try {
        console.log(`🗑️ Deleting job ${jobId}...`);

        const response = await api.delete(`/jobs/${jobId}/`);

        console.log('✅ Job deleted:', jobId);
        return {
            success: true,
            message: 'Job deleted successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Delete job ${jobId} error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to delete job',
            status: error.response?.status
        };
    }
};

/**
 * POST /jobs/{job_id}/publish/ - Publish job (draft → published)
 */
export const publishJob = async (jobId: number | string) => {
    try {
        console.log(`📢 Publishing job ${jobId}...`);

        const response = await api.post(`/jobs/${jobId}/publish/`);

        console.log('✅ Job published:', jobId);
        return {
            success: true,
            data: response.data,
            message: 'Job published successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Publish job ${jobId} error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to publish job',
            status: error.response?.status
        };
    }
};

/**
 * POST /jobs/{job_id}/pause/ - Pause job (published → paused)
 */
export const pauseJob = async (jobId: number | string) => {
    try {
        console.log(`⏸️ Pausing job ${jobId}...`);

        const response = await api.post(`/jobs/${jobId}/pause/`);

        console.log('✅ Job paused:', jobId);
        return {
            success: true,
            data: response.data,
            message: 'Job paused successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Pause job ${jobId} error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to pause job',
            status: error.response?.status
        };
    }
};

/**
 * POST /jobs/{job_id}/increment_views/ - Increment view count
 */
export const incrementJobViews = async (jobId: number | string) => {
    try {
        console.log(`👁️ Incrementing views for job ${jobId}...`);

        const response = await api.post(`/jobs/${jobId}/increment_views/`);

        console.log('✅ Views incremented');
        return {
            success: true,
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Increment views error:`, error.response?.data || error.message);
        // This is non-critical, so we don't fail the whole operation
        return {
            success: false,
            status: error.response?.status
        };
    }
};

/**
 * ==================== APPLICANT API ====================
 */

/**
 * POST /applicants/ - Apply for a job with resume upload
 * Content-Type: multipart/form-data (NOT JSON!)
 */
export const applyForJob = async (formData: FormData) => {
    try {
        console.log('📝 Applying for job...');

        const response = await api.post("/applicants/", formData, {
            headers: {
                // Don't set Content-Type - axios will auto-set multipart/form-data
            }
        });

        console.log('✅ Job application submitted:', response.data.id);
        return {
            success: true,
            data: response.data,
            message: 'Application submitted successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error('❌ Apply for job error:', error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to submit application',
            errors: error.response?.data,
            status: error.response?.status
        };
    }
};

/**
 * GET /applicants/ - Get my applications (candidate) or all applicants for my jobs (employer)
 * Query params:
 * - job: filter by job_id (for employers)
 */
export const getApplicants = async (params?: { job?: number; page?: number; page_size?: number }) => {
    try {
        console.log('📋 Fetching applicants...');

        const response = await api.get("/applicants/", { params });

        console.log('Applicants API Response:', response.data);

        // Backend returns data in different structures - handle both
        const applicantsData = response.data?.data || response.data;
        const itemsList = applicantsData?.items || applicantsData;

        console.log('✅ Applicants fetched:', Array.isArray(itemsList) ? itemsList.length : 0);

        return {
            success: true,
            data: {
                items: Array.isArray(itemsList) ? itemsList : [],
                pagination: applicantsData?.pagination || { count: Array.isArray(itemsList) ? itemsList.length : 0, total_pages: 1 }
            },
            status: response.status
        };
    } catch (error: any) {
        console.error('❌ Get applicants error:', error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to fetch applicants',
            status: error.response?.status
        };
    }
};

/**
 * PATCH /applicants/{applicant_id}/update_status/ - Update application status
 */
export const updateApplicantStatus = async (
    applicantId: number | string,
    status: 'applied' | 'reviewed' | 'shortlisted' | 'rejected' | 'hired'
) => {
    try {
        console.log(`📊 Updating applicant ${applicantId} status to ${status}...`);

        const response = await api.patch(`/applicants/${applicantId}/update_status/`, {
            status
        });

        console.log('✅ Applicant status updated:', applicantId);
        return {
            success: true,
            data: response.data,
            message: 'Status updated successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Update applicant status error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to update status',
            status: error.response?.status
        };
    }
};

/**
 * PATCH /applicants/{applicant_id}/add_notes/ - Add employer notes to application
 */
export const addApplicantNotes = async (applicantId: number | string, notes: string) => {
    try {
        console.log(`📝 Adding notes to applicant ${applicantId}...`);

        const response = await api.patch(`/applicants/${applicantId}/add_notes/`, {
            employer_notes: notes
        });

        console.log('✅ Notes added:', applicantId);
        return {
            success: true,
            data: response.data,
            message: 'Notes added successfully',
            status: response.status
        };
    } catch (error: any) {
        console.error(`❌ Add notes error:`, error.response?.data || error.message);
        return {
            success: false,
            message: error.response?.data?.detail || 'Failed to add notes',
            status: error.response?.status
        };
    }
};
