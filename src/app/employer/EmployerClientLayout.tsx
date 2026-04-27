'use client'

import { ReactNode, useState, useEffect } from 'react'
import { Sidebar } from '@/components/employer/Sidebar'
import { TopBar } from '@/components/employer/TopBar'
import { CompanyProfileModal } from '@/components/employer/CompanyProfileModal'
import { usePathname } from 'next/navigation'
import { Toaster } from 'sonner'
import { useCompanyProfile, calculateCompleteness, companyKeys } from '@/lib/hooks/useCompanyProfile'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'

const pageTitles: Record<string, string> = {
    'dashboard': 'Dashboard',
    'jobs': 'My Jobs',
    'applicants': 'All Applicants',
    'company': 'Company Profile',
    'notifications': 'Notifications',
    'settings': 'Settings',
}

export default function EmployerClientLayout({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const queryClient = useQueryClient()
    const [mounted, setMounted] = useState(false)

    // Get company profile data
    const { data: company, isLoading: profileLoading } = useCompanyProfile()
    const completeness = calculateCompleteness(company)

    // Determine if we should show the modal - ALWAYS based on actual completeness
    // Never use localStorage - always check real data
    const shouldShowModal = profileLoading || completeness < 100

    useEffect(() => {
        setMounted(true)
        console.log('🔍 Layout Debug:', {
            completeness,
            profileLoading,
            shouldShowModal,
            companyData: company
        })
    }, [completeness, profileLoading, shouldShowModal, company])

    // Get page title based on current route
    const pageTitle = Object.entries(pageTitles).find(([route]) =>
        pathname.includes(route)
    )?.[1] || 'Employer Portal'

    if (!mounted) return null

    return (
        <>
            {/* IMPORTANT: Profile form is MANDATORY before accessing dashboard */}
            {/* FORCE SHOW FOR DEBUG */}
            {true ? (
                <CompanyProfileModal
                    isOpen={true}
                    onClose={() => {
                        // Force refetch of company data
                        queryClient.invalidateQueries({ queryKey: companyKeys.detail() })
                    }}
                />
            ) : (
                /* Only show dashboard/pages if profile is complete */
                <div className="flex h-screen bg-gray-100">
                    <Sidebar />
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <TopBar title={pageTitle} />
                        <main className="flex-1 overflow-auto p-6">
                            <div className="max-w-7xl mx-auto">
                                {children}
                            </div>
                        </main>
                    </div>
                    <Toaster position="top-right" />
                </div>
            )}
        </>
    )
}