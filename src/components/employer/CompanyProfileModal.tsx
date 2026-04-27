'use client'

import { useState, useEffect, useRef } from 'react'
import { Loader2, Upload, X, Building2, Globe, MapPin, FileText, Linkedin, Sparkles, CheckCircle2, LogOut, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { companyApi } from '@/lib/api/company'
import { companyKeys, calculateCompleteness } from '@/lib/hooks/useCompanyProfile'
import type { Company } from '@/lib/types/company'

interface CompanyProfileModalProps {
    isOpen: boolean
    onClose: () => void
}

export function CompanyProfileModal({ isOpen, onClose }: CompanyProfileModalProps) {
    const queryClient = useQueryClient()
    const contentRef = useRef<HTMLDivElement>(null)
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [logoFile, setLogoFile] = useState<File | null>(null)
    const [logoPreview, setLogoPreview] = useState<string>('')
    const [formData, setFormData] = useState<Partial<Company>>({
        name: '',
        industry: '',
        companySize: '',
        website: '',
        phone: '',
        location: '',
        about: '',
        socialLinks: {
            linkedin: '',

        }
    })

    // Load company data when modal opens
    useEffect(() => {
        if (isOpen) {
            const loadCompany = async () => {
                try {
                    setLoading(true)

                    // First, try to load from cache
                    let cachedData: Partial<Company> | null = null
                    if (typeof window !== 'undefined') {
                        try {
                            const cached = localStorage.getItem('companyProfileDraft')
                            cachedData = cached ? JSON.parse(cached) : null
                            if (cachedData) {
                                console.log('📦 Loaded company profile from cache')
                                setFormData(cachedData)
                                if (cachedData?.logo) setLogoPreview(cachedData.logo)
                            }
                        } catch (e) {
                            console.error('Cache read failed:', e)
                        }
                    }

                    // Then try to fetch from API
                    const data = await companyApi.getMyCompany()
                    const completenessCheck = calculateCompleteness(data)

                    // 🔒 SAFETY CHECK: If profile is already complete, close this modal immediately
                    if (completenessCheck >= 100) {
                        console.log('🔐 SAFETY CHECK: Profile already complete (100%), closing form modal');
                        // Clear draft since profile is complete
                        if (typeof window !== 'undefined') {
                            localStorage.removeItem('companyProfileDraft')
                        }
                        setTimeout(() => onClose(), 300);
                        return;
                    }

                    console.log('📋 Raw company data from API:', {
                        name: `"${data?.name}"`,
                        industry: `"${data?.industry}"`,
                        companySize: `"${data?.companySize}"`,
                    })

                    // Always set formData from API but ensure empty strings for new users
                    setFormData(data as Partial<Company>)
                    if (data?.logo) {
                        setLogoPreview(data.logo)
                    }

                    // Save fetched data to cache
                    if (typeof window !== 'undefined') {
                        localStorage.setItem('companyProfileDraft', JSON.stringify(data))
                    }
                } catch (err: any) {
                    console.error('❌ Modal API Error:', {
                        status: err.response?.status,
                        data: err.response?.data,
                        message: err.message,
                    })

                    const errorMsg =
                        err.response?.data?.detail ||
                        err.response?.data?.message ||
                        err.message ||
                        'Failed to load company profile'

                    console.error('📋 Error message:', errorMsg)
                    toast.error(errorMsg)
                } finally {
                    setLoading(false)
                }
            }
            loadCompany()
        }
    }, [isOpen])

    // Auto-save form data to localStorage whenever it changes
    useEffect(() => {
        if (typeof window !== 'undefined' && isOpen) {
            const timer = setTimeout(() => {
                localStorage.setItem('companyProfileDraft', JSON.stringify(formData))
                console.log('💾 Company profile auto-saved to cache')
            }, 500) // Debounce: save after 500ms of no changes

            return () => clearTimeout(timer)
        }
    }, [formData, isOpen])

    const handleInputChange = (field: string, value: string | number | boolean) => {
        setFormData(prev => {
            if (field.includes('.')) {
                const [parent, child] = field.split('.')
                return {
                    ...prev,
                    [parent]: {
                        ...(prev[parent as keyof Company] as any),
                        [child]: value
                    }
                }
            }
            return { ...prev, [field]: value }
        })
    }

    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        if (file.size > 2 * 1024 * 1024) {
            toast.error('Logo must be less than 2MB')
            return
        }

        if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
            toast.error('Logo must be PNG or JPG')
            return
        }

        setLogoFile(file)
        const reader = new FileReader()
        reader.onloadend = () => {
            const logoData = reader.result as string
            setLogoPreview(logoData)
            // ✅ Also set logo in formData so completeness calculation includes it
            setFormData(prev => ({
                ...prev,
                logo: logoData
            }))
        }
        reader.readAsDataURL(file)
    }

    const handleBackToLogin = () => {
        console.log('🔙 Going back to login...')
        try {
            // Clear all storage
            localStorage.clear()
            sessionStorage.clear()
        } catch (e) {
            console.error('Storage clear error:', e)
        }

        // IMMEDIATE redirect - no delay, no async
        window.location.href = '/login'
    }

    const handleSave = async () => {
        // MANDATORY VALIDATION - ALL 8 FIELDS REQUIRED (including logo)
        const name = (formData.name || '').trim()
        const industry = (formData.industry || '').trim()
        const companySize = (formData.companySize || '').trim()
        const website = (formData.website || '').trim()
        const phone = (formData.phone || '').trim()
        const location = (formData.location || '').trim()
        const about = (formData.about || '').trim()

        // Debug
        console.log('🔴 SAVE ATTEMPT - VALIDATING ALL FIELDS:', {
            name: `"${name}"`,
            industry: `"${industry}"`,
            companySize: `"${companySize}"`,
            website: `"${website}"`,
            phone: `"${phone}"`,
            location: `"${location}"`,
            about: `"${about}"`,
            hasLogo: !!logoPreview
        })

        // STRICT - NO EMPTY VALUES ALLOWED
        if (!name) {
            toast.error('⚠️ Company name is REQUIRED')
            return
        }
        if (!industry) {
            toast.error('⚠️ Industry is REQUIRED')
            return
        }
        if (!companySize) {
            toast.error('⚠️ Company size is REQUIRED')
            return
        }
        if (!website) {
            toast.error('⚠️ Website is REQUIRED')
            return
        }
        if (!phone) {
            toast.error('⚠️ Phone Number is REQUIRED')
            return
        }
        if (!location) {
            toast.error('⚠️ Location/HQ is REQUIRED')
            return
        }
        if (!about) {
            toast.error('⚠️ About Company description is REQUIRED')
            return
        }
        if (!logoPreview) {
            toast.error('⚠️ Company Logo is REQUIRED - Please upload a logo')
            return
        }

        try {
            setSaving(true)

            // Validate website URL
            if (website && !website.startsWith('http')) {
                toast.error('⚠️ Website must start with http:// or https://')
                setSaving(false)
                return
            }

            // Upload logo if new file selected
            if (logoFile) {
                await companyApi.uploadLogo(logoFile)
            }

            // Convert camelCase to snake_case for backend
            const backendData = {
                name: formData.name,
                industry: formData.industry,
                company_size: formData.companySize,  // Backend expects snake_case
                website: formData.website,
                phone: formData.phone,
                location: formData.location,
                about: formData.about,
                social_links: formData.socialLinks  // Backend expects snake_case
            }

            console.log('📤 Sending to backend (converted to snake_case):', backendData)
            const updated = await companyApi.updateMyCompany(backendData)
            const finalCompleteness = calculateCompleteness(updated)

            console.log('✅ PROFILE SAVED - ALL FIELDS VALIDATED:', {
                finalCompleteness,
                name: `"${updated.name}"`,
                industry: `"${updated.industry}"`,
                companySize: `"${updated.companySize}"`,
                website: `"${updated.website}"`,
                location: `"${updated.location}"`,
                about: `"${(updated.about || '').substring(0, 50)}..."`
            })

            if (finalCompleteness < 100) {
                toast.error('❌ Profile incomplete - All 6 required fields needed')
                return
            }

            // Invalidate cache
            queryClient.invalidateQueries({ queryKey: companyKeys.detail() })

            // Clear draft since profile is now saved
            if (typeof window !== 'undefined') {
                localStorage.removeItem('companyProfileDraft')
            }

            toast.success('✅ Profile 100% complete! Entering dashboard...')
            onClose()
        } catch (err: any) {
            console.error('❌ Save handler error:', err)
            const errorMsg = err.message || err.response?.data?.detail || 'Failed to save company profile'
            toast.error(errorMsg)
        } finally {
            setSaving(false)
        }
    }

    // Calculate completeness percentage with STRICT VALIDATION - ALL FIELDS REQUIRED
    const nameValue = (formData.name || '').trim()
    const industryValue = (formData.industry || '').trim()
    const companySizeValue = (formData.companySize || '').trim()
    const websiteValue = (formData.website || '').trim()
    const phoneValue = (formData.phone || '').trim()
    const locationValue = (formData.location || '').trim()
    const aboutValue = (formData.about || '').trim()

    const isNameFilled = nameValue !== ''
    const isIndustryFilled = industryValue !== ''
    const isCompanySizeFilled = companySizeValue !== ''
    const isWebsiteFilled = websiteValue !== ''
    const isPhoneFilled = phoneValue !== ''
    const isLocationFilled = locationValue !== ''
    const isAboutFilled = aboutValue !== ''
    const isLogoUploaded = !!logoPreview

    // ALL 8 FIELDS MUST BE FILLED (including logo)
    const allRequiredFilled = isNameFilled && isIndustryFilled && isCompanySizeFilled &&
        isWebsiteFilled && isPhoneFilled && isLocationFilled && isAboutFilled && isLogoUploaded

    const completeness = calculateCompleteness(formData as Partial<Company>)
    const displayCompleteness = allRequiredFilled ? completeness : 0

    // Get list of missing fields for error display
    const missingFields: string[] = []
    if (!isNameFilled) missingFields.push('Company Name')
    if (!isIndustryFilled) missingFields.push('Industry')
    if (!isCompanySizeFilled) missingFields.push('Company Size')
    if (!isWebsiteFilled) missingFields.push('Website')
    if (!isPhoneFilled) missingFields.push('Phone Number')
    if (!isLocationFilled) missingFields.push('Location/HQ')
    if (!isAboutFilled) missingFields.push('About Company')
    if (!isLogoUploaded) missingFields.push('Company Logo')

    // Auto-log button state for debugging
    useEffect(() => {
        console.log('🔘 BUTTON STATE UPDATED - ALL 8 FIELDS CHECK:', {
            buttonDisabled: !allRequiredFilled,
            name: `"${nameValue}"`,
            industry: `"${industryValue}"`,
            companySize: `"${companySizeValue}"`,
            website: `"${websiteValue}"`,
            phone: `"${phoneValue}"`,
            location: `"${locationValue}"`,
            about: `"${aboutValue}"`,
            logo: `${isLogoUploaded ? '✅' : '❌'}`,
            missingFields: missingFields.length > 0 ? missingFields : '✅ All filled'
        })
    }, [nameValue, industryValue, companySizeValue, websiteValue, phoneValue, locationValue, aboutValue, isLogoUploaded, missingFields])

    // Add Escape key handler to go back to login
    useEffect(() => {
        if (!isOpen) return

        const handleEscapeKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                console.log('🔑 Escape pressed - redirecting to login')
                handleBackToLogin()
            }
        }

        window.addEventListener('keydown', handleEscapeKey)
        return () => window.removeEventListener('keydown', handleEscapeKey)
    }, [isOpen])

    if (!isOpen) return null

    // 🔒 SECURITY: Form cannot be dismissed until profile is 100% complete
    const canClose = allRequiredFilled && completeness === 100

    return (
        <div
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-2 sm:p-4"
            // 🔒 Prevent closing by clicking outside if form is not complete
            // But allow ALL internal interactions (file upload, inputs, buttons)
            onClick={(e) => {
                // Only prevent close if clicking on the background (not inside card)
                if (e.target === e.currentTarget && !canClose) {
                    e.stopPropagation();
                }
            }}
        >
            <Card className="w-full max-w-sm sm:max-w-2xl lg:max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto shadow-2xl border-0 bg-white rounded-2xl">
                {/* Header with Progress */}
                <div className="sticky top-0 bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 text-white p-4 sm:p-6 border-b-4 border-indigo-800">
                    <div className="flex flex-col sm:flex-row items-start justify-between gap-3 sm:gap-4 mb-4">
                        <div className="flex-1">
                            <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                                <Building2 size={24} className="hidden sm:block" />
                                <Building2 size={20} className="sm:hidden" />
                                <span>Complete Profile</span>
                            </h2>
                            <p className="text-indigo-100 text-xs sm:text-sm mt-1">Fill in your company details to get started • <span className="font-semibold">Press ESC to go back</span></p>
                        </div>
                        {/* Right side with Ready status and Back button */}
                        <div className="flex gap-2 sm:gap-3 w-full sm:w-auto">
                            {/* 🔒 Lock indicator - Form is mandatory */}
                            <div className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold flex items-center gap-2 whitespace-nowrap ${allRequiredFilled ? 'bg-green-500/20 text-green-100' : 'bg-red-500/20 text-red-100'
                                }`}>
                                {allRequiredFilled ? '✅ Ready' : '🔒 Required'}
                            </div>
                            {/* Back to Login button */}
                            <button
                                onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    console.log('🔙 Back button clicked!')
                                    handleBackToLogin()
                                }}
                                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs sm:text-sm font-bold flex items-center gap-2 whitespace-nowrap transition cursor-pointer z-50 relative shadow-lg hover:shadow-xl"
                                title="Click to go back to login (or press ESC)"
                                type="button"
                            >
                                <ArrowLeft size={16} />
                                <span>Back</span>
                            </button>
                            {/* Fallback: Direct Link */}
                            <a
                                href="/login"
                                onClick={(e) => {
                                    e.preventDefault()
                                    localStorage.clear()
                                    window.location.href = '/login'
                                }}
                                className="px-2 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-xs font-bold flex items-center justify-center transition cursor-pointer"
                                title="Emergency exit"
                            >
                                ✕
                            </a>
                        </div>
                    </div>

                    {/* Progress Section */}
                    <div className="bg-white/10 rounded-lg p-3 sm:p-4">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-indigo-100 font-medium text-sm sm:text-base">Completeness</p>
                            <p className="text-xl sm:text-2xl font-bold text-white">{displayCompleteness}%</p>
                        </div>
                        <div className="w-full bg-indigo-900/50 rounded-full h-2 sm:h-3 overflow-hidden">
                            <div
                                className="bg-gradient-to-r from-yellow-400 via-green-400 to-emerald-500 h-full rounded-full transition-all duration-300"
                                style={{ width: `${displayCompleteness}%` }}
                            />
                        </div>
                        <p className="text-indigo-100 text-xs sm:text-sm mt-2 flex items-center gap-1">
                            <Sparkles size={12} className="hidden sm:block" />
                            <span>{!allRequiredFilled ? '⚠️ Complete all 8 fields (incl. logo)' : '✅ All fields complete!'}</span>
                        </p>
                    </div>
                </div>

                <CardContent className="p-4 sm:p-6 space-y-4 sm:space-y-6" ref={contentRef}>
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12 gap-4">
                            <Loader2 size={40} className="animate-spin text-indigo-600" />
                            <p className="text-gray-600 font-medium">Loading...</p>
                        </div>
                    ) : (
                        <>
                            {/* Logo Section */}
                            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 sm:p-6 border-2 border-indigo-200/50">
                                <label className="text-sm sm:text-base font-bold text-indigo-900 flex items-center gap-2 mb-4">
                                    <Upload size={18} className="text-indigo-600" />
                                    Company Logo
                                </label>
                                <div className="relative">
                                    {logoPreview ? (
                                        <div className="relative w-24 h-24 sm:w-32 sm:h-32 mx-auto">
                                            <img src={logoPreview} alt="Logo preview" className="w-full h-full object-contain rounded-lg border-2 border-indigo-300 bg-white" />
                                            <button
                                                onClick={() => {
                                                    setLogoFile(null)
                                                    setLogoPreview('')
                                                    // ✅ Also remove from formData
                                                    setFormData(prev => ({
                                                        ...prev,
                                                        logo: undefined
                                                    }))
                                                }}
                                                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 shadow-lg"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="flex flex-col items-center justify-center w-full px-4 sm:px-6 py-6 sm:py-8 border-2 border-dashed border-indigo-300 rounded-lg cursor-pointer hover:bg-indigo-100/50 transition bg-white/50">
                                            <Upload size={28} className="text-indigo-500 mb-2 sm:hidden" />
                                            <Upload size={32} className="text-indigo-500 mb-2 hidden sm:block" />
                                            <p className="text-xs sm:text-sm font-semibold text-indigo-900">Click to upload logo</p>
                                            <p className="text-xs text-indigo-600 text-center">PNG/JPG, max 2MB</p>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg"
                                                onChange={handleLogoChange}
                                                className="hidden"
                                            />
                                        </label>
                                    )}
                                </div>
                            </div>

                            {/* Basic Information Section */}
                            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 sm:p-6 border-2 border-indigo-200/50">
                                <h3 className="text-base sm:text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2">
                                    <Building2 size={20} className="text-indigo-600" />
                                    Basic Information
                                </h3>
                                <div className="space-y-4">
                                    {/* Company Name */}
                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-indigo-900">Company Name *</label>
                                        <Input
                                            placeholder="e.g. TechCorp Solutions"
                                            value={formData.name || ''}
                                            onChange={(e) => handleInputChange('name', e.target.value)}
                                            className="h-11 sm:h-12 rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 bg-white text-sm"
                                        />
                                    </div>

                                    {/* Industry & Company Size */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs sm:text-sm font-semibold text-indigo-900">Industry *</label>
                                            <select
                                                value={formData.industry || ''}
                                                onChange={(e) => handleInputChange('industry', e.target.value)}
                                                className="w-full h-11 sm:h-12 px-3 sm:px-4 border-2 border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-medium"
                                            >
                                                <option value="">Select industry...</option>
                                                <option value="Technology">Technology</option>
                                                <option value="Finance">Finance</option>
                                                <option value="Healthcare">Healthcare</option>
                                                <option value="Retail">Retail</option>
                                                <option value="Manufacturing">Manufacturing</option>
                                                <option value="Education">Education</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs sm:text-sm font-semibold text-indigo-900">Company Size *</label>
                                            <select
                                                value={formData.companySize || ''}
                                                onChange={(e) => handleInputChange('companySize', e.target.value)}
                                                className="w-full h-11 sm:h-12 px-3 sm:px-4 border-2 border-indigo-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-medium"
                                            >
                                                <option value="">Select size...</option>
                                                <option value="1-10">1-10</option>
                                                <option value="11-50">11-50</option>
                                                <option value="51-200">51-200</option>
                                                <option value="201-500">201-500</option>
                                                <option value="501-1000">501-1000</option>
                                                <option value="1000+">1000+</option>
                                            </select>
                                        </div>
                                    </div>

                                    {/* Founded Year */}
                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-indigo-900">Founded Year</label>
                                        <Input
                                            type="number"
                                            placeholder="e.g. 2015"
                                            value={formData.foundedYear || ''}
                                            onChange={(e) => handleInputChange('foundedYear', e.target.value ? parseInt(e.target.value) : '')}
                                            className="h-11 sm:h-12 rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 bg-white text-sm"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Contact & Social Links Section */}
                            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 sm:p-6 border-2 border-indigo-200/50">
                                <h3 className="text-base sm:text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2">
                                    <Globe size={20} className="text-indigo-600" />
                                    Contact & Social Links
                                </h3>
                                <div className="space-y-4">
                                    {/* Website */}
                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-indigo-900">Website *</label>
                                        <Input
                                            placeholder="https://example.com"
                                            value={formData.website || ''}
                                            onChange={(e) => handleInputChange('website', e.target.value)}
                                            className="h-11 sm:h-12 rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 bg-white text-sm"
                                        />
                                    </div>

                                    {/* Phone Number */}
                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-indigo-900">Phone Number *</label>
                                        <Input
                                            type="tel"
                                            placeholder="+1 (555) 123-4567"
                                            value={formData.phone || ''}
                                            onChange={(e) => handleInputChange('phone', e.target.value)}
                                            className="h-11 sm:h-12 rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 bg-white text-sm"
                                        />
                                    </div>

                                    {/* Location */}
                                    <div className="space-y-2">
                                        <label className="text-xs sm:text-sm font-semibold text-indigo-900 flex items-center gap-2">
                                            <MapPin size={16} className="text-indigo-600" /> Location / HQ *
                                        </label>
                                        <Input
                                            placeholder="e.g. San Francisco, CA"
                                            value={formData.location || ''}
                                            onChange={(e) => handleInputChange('location', e.target.value)}
                                            className="h-11 sm:h-12 rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 bg-white text-sm"
                                        />
                                    </div>

                                    {/* Social Links Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-3">
                                        <div className="space-y-2">
                                            <label className="text-xs sm:text-sm font-semibold text-indigo-900 flex items-center gap-1">
                                                <Linkedin size={14} className="text-blue-600" /> LinkedIn
                                            </label>
                                            <Input
                                                placeholder="linkedin.com/company/"
                                                value={formData.socialLinks?.linkedin || ''}
                                                onChange={(e) => handleInputChange('socialLinks.linkedin', e.target.value)}
                                                className="h-10 text-xs rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 bg-white"
                                            />
                                        </div>






                                    </div>
                                </div>
                            </div>

                            {/* About Company Section */}
                            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 sm:p-6 border-2 border-indigo-200/50">
                                <h3 className="text-base sm:text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2">
                                    <FileText size={20} className="text-indigo-600" />
                                    About Your Company
                                </h3>
                                <Textarea
                                    placeholder="Tell us about your company, mission, and culture..."
                                    value={formData.about || ''}
                                    onChange={(e) => handleInputChange('about', e.target.value)}
                                    className="min-h-24 sm:min-h-28 rounded-lg border-indigo-200 focus:border-indigo-600 focus:ring-indigo-500 focus:ring-1 resize-none bg-white text-sm"
                                    maxLength={2000}
                                />
                                <p className="text-xs text-indigo-600 mt-2 flex items-center justify-between">
                                    <span>Max 2000</span>
                                    <span className="font-semibold">{(formData.about || '').length}/2000</span>
                                </p>
                            </div>

                            {/* Submit Button with Debug Label */}
                            <div className="space-y-2">
                                {!allRequiredFilled && (
                                    <div className="bg-red-50 border-2 border-red-200 rounded-lg p-3 sm:p-4">
                                        <p className="text-xs sm:text-sm font-bold text-red-600 text-center mb-2">
                                            ❌ Please fill the missing fields:
                                        </p>
                                        <div className="grid grid-cols-2 gap-1 sm:gap-2 mb-3">
                                            {missingFields.map((field) => (
                                                <p key={field} className="text-xs text-red-600 text-center">
                                                    • {field}
                                                </p>
                                            ))}
                                        </div>
                                        <button
                                            onClick={() => {
                                                // Scroll to top of form to see missing fields
                                                if (contentRef.current) {
                                                    contentRef.current.scrollTo({ top: 0, behavior: 'smooth' })
                                                }
                                            }}
                                            className="w-full text-xs sm:text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-100 py-2 rounded transition"
                                        >
                                            ⬆️ Scroll up to fill missing fields
                                        </button>
                                    </div>
                                )}
                                <Button
                                    onClick={handleSave}
                                    disabled={saving || !allRequiredFilled}
                                    className="w-full bg-gradient-to-r from-indigo-600 via-indigo-600 to-indigo-700 hover:from-indigo-700 hover:via-indigo-700 hover:to-indigo-800 text-white font-bold h-12 sm:h-14 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-lg shadow-lg hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            <span className="hidden sm:inline">Saving Profile...</span>
                                            <span className="sm:hidden">Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 size={18} />
                                            <span className="hidden sm:inline">Complete and Continue</span>
                                            <span className="sm:hidden">Continue</span>
                                        </>
                                    )}
                                </Button>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>
        </div >
    )
}
