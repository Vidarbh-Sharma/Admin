import { useQuery } from '@tanstack/react-query'
import { companyApi } from '@/lib/api/company'
import type { Company } from '@/lib/types/company'

export const companyKeys = {
    all: ['company'] as const,
    detail: () => [...companyKeys.all, 'detail'] as const,
}

export function useCompanyProfile() {
    return useQuery({
        queryKey: companyKeys.detail(),
        queryFn: async () => {
            try {
                console.log('🏢 Loading company profile...')
                return await companyApi.getMyCompany()
            } catch (error: any) {
                console.error('❌ Failed to load company:', error.message)
                // Don't throw - return null so page doesn't hang
                // This allows dashboard to show even if company fails
                return null
            }
        },
        staleTime: 1000 * 60 * 5, // 5 minutes
        retry: 1, // Retry once on failure
        enabled: true, // Always enabled
        networkMode: 'always', // Don't wait for network
    })
}

export function calculateCompleteness(company: Partial<Company> | null | undefined): number {
    if (!company) return 0

    // MANDATORY FIELDS - Logo is OPTIONAL (can upload later)
    const requiredFields: (keyof Company)[] = [
        'name',           // Company Name
        'industry',       // Industry
        'companySize',    // Company Size
        'website',        // Website
        'location',       // Location/HQ Address
        'about',          // About Company
    ]

    const completed = requiredFields.filter(field => {
        const value = company[field]
        // Must be non-empty after trimming
        if (typeof value === 'string') {
            return value.trim() !== ''
        }
        return value !== null && value !== undefined && value !== ''
    }).length

    return Math.round((completed / requiredFields.length) * 100)
}

export function useIsProfileIncomplete() {
    const { data: company, isLoading } = useCompanyProfile()
    const completeness = calculateCompleteness(company)

    return {
        isIncomplete: completeness < 100,
        completeness,
        isLoading,
    }
}
