'use client'

import { useEffect, useState } from 'react'
import { Loader2, Save, Globe, MapPin, FileText, Linkedin, Upload, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { companyApi } from '@/lib/api/company'
import { companyKeys } from '@/lib/hooks/useCompanyProfile'
import type { Company } from '@/lib/types/company'

/**
 * Form data type - uses camelCase for frontend convenience
 * Converted to snake_case before sending to backend
 */
interface FormCompany extends Partial<Company> {
    companySize?: string
    foundedYear?: number
    location?: string
    about?: string
    socialLinks?: { linkedin?: string }
}

/**
 * Parse location string to extract city and country
 * Supports formats like:
 * - "San Francisco, CA, USA"
 * - "New York, United States"
 * - "London, UK"
 * - "Bangalore, India"
 */
function parseLocation(locationStr: string): { city?: string; country?: string } {
    if (!locationStr.trim()) return {}

    const parts = locationStr.split(',').map(p => p.trim()).filter(p => p)

    if (parts.length === 0) return {}

    // Extract city and country
    const city = parts[0] || undefined
    const country = parts[parts.length - 1] || undefined

    // Map common country abbreviations to full names
    const countryMap: Record<string, string> = {
        'USA': 'United States',
        'US': 'United States',
        'UK': 'United Kingdom',
        'GB': 'United Kingdom',
        'CA': 'Canada',
        'AU': 'Australia',
        'DE': 'Germany',
        'FR': 'France',
        'JP': 'Japan',
        'CN': 'China',
        'SG': 'Singapore',
        'IN': 'India',
    }

    const mappedCountry = country ? (countryMap[country.toUpperCase()] || country) : undefined

    return { city, country: mappedCountry }
}

export default function CompanyProfilePage() {
    const queryClient = useQueryClient()
    const [company, setCompany] = useState<Partial<Company> | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [logoFile, setLogoFile] = useState<File | null>(null)
    const [logoPreview, setLogoPreview] = useState<string>('')
    const [formData, setFormData] = useState<FormCompany>({})
    const [unsavedChanges, setUnsavedChanges] = useState(false)

    // Load company data
    useEffect(() => {
        const loadCompany = async () => {
            try {
                setLoading(true)
                console.log('📍 Company Profile Page: Starting load...')

                // First try to load from cache
                let cachedData: Partial<Company> | null = null
                if (typeof window !== 'undefined') {
                    try {
                        const cached = localStorage.getItem('companyProfilePage')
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

                console.log('🔄 Calling companyApi.getMyCompany()...')
                const data = await companyApi.getMyCompany()
                console.log('✅ Got company data:', data)
                setCompany(data)
                setFormData(data)
                if (data?.logo) {
                    setLogoPreview(data.logo)
                }

                // Save to cache
                if (typeof window !== 'undefined') {
                    localStorage.setItem('companyProfilePage', JSON.stringify(data))
                }
            } catch (err: any) {
                console.log('❌ Company API Error caught!')
                console.log('📋 Error message:', err.message)
                console.log('📋 Error status:', err.response?.status)
                console.log('📋 Error data:', err.response?.data)
                console.log('🔗 URL attempted:', err.config?.url)

                // 404 errors are handled in the API (returns empty object), shouldn't reach here
                // Only show error toast for OTHER errors (401, 500, etc)
                const status = err.response?.status
                if (status !== 404) {
                    const errorMsg =
                        err.response?.data?.detail ||
                        err.response?.data?.message ||
                        err.message ||
                        'Failed to load company profile'

                    console.error('📋 Final error message to show:', errorMsg)
                    toast.error(errorMsg)
                }
            } finally {
                setLoading(false)
            }
        }
        loadCompany()
    }, [])

    // Auto-save form data to localStorage
    useEffect(() => {
        if (typeof window !== 'undefined' && unsavedChanges) {
            const timer = setTimeout(() => {
                localStorage.setItem('companyProfilePage', JSON.stringify(formData))
                console.log('💾 Company profile auto-saved to cache')
            }, 500) // Debounce: save after 500ms of no changes

            return () => clearTimeout(timer)
        }
    }, [formData, unsavedChanges])

    // Handle text input changes
    const handleInputChange = (field: string, value: string | number | boolean) => {
        setFormData(prev => {
            if (field.includes('.')) {
                // Handle nested properties like 'socialLinks.linkedin'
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
        setUnsavedChanges(true)
    }

    // Handle logo file selection
    const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        // Validate file size (max 2MB)
        if (file.size > 2 * 1024 * 1024) {
            toast.error('Logo must be less than 2MB')
            return
        }

        // Validate file type
        if (!['image/png', 'image/jpeg', 'image/jpg'].includes(file.type)) {
            toast.error('Logo must be PNG or JPG')
            return
        }

        setLogoFile(file)
        const reader = new FileReader()
        reader.onloadend = () => {
            setLogoPreview(reader.result as string)
        }
        reader.readAsDataURL(file)
        setUnsavedChanges(true)
    }

    // Remove logo
    const handleRemoveLogo = () => {
        setLogoFile(null)
        setLogoPreview('')
        setFormData(prev => ({ ...prev, logo: undefined }))
        setUnsavedChanges(true)
    }

    // Logo upload disabled - backend endpoint doesn't exist
    // handleLogoChange and handleRemoveLogo are no longer used

    // Handle cancel - reset form to original company data
    const handleCancel = () => {
        setFormData(company || {})
        setUnsavedChanges(false)
        toast.info('Changes cancelled')
    }

    // Calculate profile completeness
    const calculateCompletion = () => {
        const requiredFields = [
            formData.name,
            formData.email,
            formData.industry,
            formData.companySize,
            formData.about,
            formData.website,
            formData.phone,
            formData.city,
            formData.country
        ]
        const completed = requiredFields.filter(field => field && String(field).trim().length > 0).length
        return Math.round((completed / requiredFields.length) * 100)
    }

    // Save company data
    const handleSave = async () => {
        try {
            setSaving(true)
            console.log('💾 Starting save...')

            // ✅ VALIDATE COMPANY NAME before sending
            if (!formData.name || formData.name.trim().length < 2) {
                toast.error('❌ Company name is required and must be at least 2 characters')
                setSaving(false)
                return
            }

            // ✅ VALIDATE EMAIL before sending
            if (!formData.email || !formData.email.trim()) {
                toast.error('❌ Company email is required')
                setSaving(false)
                return
            }

            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(formData.email)) {
                toast.error('❌ Invalid email format. Must be like: company@example.com')
                setSaving(false)
                return
            }

            // ✅ VALIDATE WEBSITE URL before sending
            if (formData.website && formData.website.trim()) {
                try {
                    new URL(formData.website)
                    console.log('✅ Website URL is valid:', formData.website)
                } catch (e) {
                    toast.error('❌ Invalid website URL. Must start with http:// or https://')
                    setSaving(false)
                    return
                }
            }

            // Upload logo if changed (ALLOW TO FAIL WITHOUT BLOCKING PROFILE SAVE)
            if (logoFile) {
                console.log('📸 Uploading logo...')
                try {
                    toast.loading('📸 Uploading logo...')
                    const logoResponse = await companyApi.uploadLogo(logoFile)
                    console.log('✅ Logo uploaded successfully:', logoResponse)
                    toast.success('✅ Logo uploaded successfully!')
                    setLogoFile(null)
                } catch (logoErr: any) {
                    const logoErrorMsg = logoErr?.message || 'Logo upload failed'
                    console.warn('⚠️ Logo upload failed:', logoErrorMsg)
                    console.warn('⚠️ Full error:', logoErr)
                    // Show warning but don't block profile save - logo is optional
                    toast.warning(`⚠️ Logo upload failed: ${logoErrorMsg}`)
                    console.log('📝 Continuing with profile save even though logo failed')
                }
            }

            // Convert camelCase to snake_case for backend + field name mapping
            // START WITH MINIMAL REQUIRED FIELDS ONLY
            const backendData: Record<string, any> = {
                name: formData.name || '',
                email: formData.email || '',
            }

            // Add optional fields ONLY if they have values
            if (formData.phone?.trim()) backendData.phone = formData.phone
            if (formData.industry?.trim()) backendData.industry = formData.industry
            if (formData.companySize?.trim()) backendData.company_size = formData.companySize
            if (formData.foundedYear) backendData.founded_year = formData.foundedYear
            if (formData.city?.trim()) backendData.city = formData.city
            if (formData.country?.trim()) backendData.country = formData.country
            if (formData.about?.trim()) backendData.description = formData.about

            // Website - only add if it looks valid (has http/https and domain)
            if (formData.website?.trim()) {
                const websiteStr = formData.website.trim()
                if (websiteStr.startsWith('http://') || websiteStr.startsWith('https://')) {
                    backendData.website = websiteStr
                } else {
                    // Don't include invalid URLs
                    console.warn('⚠️ Skipping invalid website URL:', websiteStr)
                }
            }

            if (formData.socialLinks) backendData.social_links = formData.socialLinks

            console.log('📤 Converted data to snake_case:', JSON.stringify(backendData, null, 2))
            console.log('📤 Calling updateMyCompany...')

            const updatedCompany = await companyApi.updateMyCompany(backendData)

            console.log('✅ Update successful, response:', updatedCompany)
            setCompany(updatedCompany)
            setFormData(updatedCompany)
            setUnsavedChanges(false)

            // Invalidate the company profile query cache so dashboard gets fresh data
            queryClient.invalidateQueries({ queryKey: companyKeys.detail() })

            // Update cache with new data
            if (typeof window !== 'undefined') {
                localStorage.setItem('companyProfilePage', JSON.stringify(updatedCompany))
            }

            toast.success('Company profile updated successfully!')
        } catch (err: any) {
            console.log('='.repeat(60));
            console.log('❌ SAVE ERROR');
            console.log('='.repeat(60));
            console.log('Error:', err);
            console.log('Error message:', err?.message);
            console.log('='.repeat(60));

            // Show detailed error from backend
            const errorDetail = err?.response?.data?.website?.[0] ||
                err?.response?.data?.detail ||
                err?.message ||
                'Failed to save company profile'

            toast.error('❌ ' + errorDetail)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="p-8 flex flex-col items-center justify-center min-h-screen gap-4">
                <Loader2 size={40} className="animate-spin text-indigo-600" />
                <p className="text-gray-600 font-medium">Loading company profile...</p>
            </div>
        )
    }

    const completeness = calculateCompletion()

    return (
        <div className="p-4 md:p-8 space-y-8 max-w-5xl mx-auto animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-4">
                <div>
                    <h1 className="text-4xl font-black text-gray-900 mb-2">Company Profile</h1>
                    <p className="text-gray-600 font-medium">Build your company brand and attract top talent with a complete profile</p>
                </div>
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-indigo-600 text-white font-bold rounded-xl h-12 px-6 self-start md:self-auto hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                >
                    <>
                        {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </>
                </Button>
            </div>

            {/* Profile Completion Progress */}
            <Card className="rounded-2xl border-0 bg-gradient-to-r from-indigo-50 to-blue-50">
                <CardContent className="p-6">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="font-bold text-gray-900">Profile Completeness</h3>
                        <span className="text-lg font-black bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">{completeness}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
                        <div
                            className="bg-gradient-to-r from-indigo-600 to-blue-600 h-2.5 rounded-full transition-all duration-300"
                            style={{ width: `${completeness}%` }}
                        />
                    </div>
                    {completeness < 100 && (
                        <p className="text-sm text-indigo-700 mt-3 font-medium">
                            ✨ Add optional details like website, location, and company story to enhance your profile
                        </p>
                    )}
                    {completeness === 100 && (
                        <p className="text-sm text-green-700 mt-3 font-medium">
                            ✅ Perfect! Your profile is complete
                        </p>
                    )}
                </CardContent>
            </Card>

            {/* Logo & Basic Info */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Logo Upload */}
                <div className="lg:col-span-1">
                    <Card className="rounded-2xl border-gray-100 bg-white shadow-sm hover:shadow-md transition-all">
                        <CardHeader>
                            <CardTitle className="text-base font-bold flex items-center gap-2">
                                📸 Company Logo
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {logoPreview ? (
                                <div className="relative">
                                    <img
                                        src={logoPreview}
                                        alt="Company logo"
                                        className="w-full h-32 object-contain bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-4 border border-indigo-100"
                                    />
                                    <button
                                        onClick={handleRemoveLogo}
                                        className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-md"
                                        title="Remove logo"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="w-full h-32 bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl border-2 border-dashed border-indigo-200 flex items-center justify-center hover:border-indigo-300 transition-colors">
                                    <span className="text-indigo-400 text-xs font-medium text-center">No logo uploaded</span>
                                </div>
                            )}

                            <label className="flex items-center justify-center gap-2 p-3 bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl cursor-pointer hover:border-indigo-300 hover:shadow-sm transition-all">
                                <Upload size={16} className="text-indigo-600" />
                                <span className="text-sm font-bold text-indigo-600">Upload Logo</span>
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleLogoChange}
                                    className="hidden"
                                />
                            </label>
                            <p className="text-xs text-gray-500 text-center">PNG or JPG, max 2MB</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Basic Info */}
                <div className="lg:col-span-2 space-y-4">
                    <Card className="rounded-2xl border-gray-100 bg-white shadow-sm hover:shadow-md transition-all">
                        <CardHeader>
                            <CardTitle className="text-base font-bold">Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <label className="text-sm font-bold text-gray-700 mb-2 block">Company Name *</label>
                                <Input
                                    placeholder="e.g. TechCorp Solutions"
                                    value={formData.name || ''}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-bold text-gray-700 mb-2 block">Industry</label>
                                    <select
                                        value={formData.industry || ''}
                                        onChange={(e) => handleInputChange('industry', e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-medium text-gray-900"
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

                                <div>
                                    <label className="text-sm font-bold text-gray-700 mb-2 block">Company Size</label>
                                    <select
                                        value={formData.companySize || ''}
                                        onChange={(e) => handleInputChange('companySize', e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-200 bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none font-medium text-gray-900"
                                    >
                                        <option value="">Select size...</option>
                                        <option value="1-10">1-10 employees</option>
                                        <option value="11-50">11-50 employees</option>
                                        <option value="51-200">51-200 employees</option>
                                        <option value="201-500">201-500 employees</option>
                                        <option value="501-1000">501-1000 employees</option>
                                        <option value="1000+">1000+ employees</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-bold text-gray-700 mb-2 block">Founded Year</label>
                                <Input
                                    type="number"
                                    placeholder="e.g. 2015"
                                    value={formData.foundedYear || ''}
                                    onChange={(e) => handleInputChange('foundedYear', parseInt(e.target.value) || 0)}
                                    min={1800}
                                    max={new Date().getFullYear()}
                                    className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Contact & Social Info */}
            <Card className="rounded-2xl border-gray-100 bg-white shadow-sm hover:shadow-md transition-all">
                <CardHeader>
                    <CardTitle className="text-base font-bold">Contact & Social Links</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                            <Globe size={16} className="text-indigo-600" /> Website
                        </label>
                        <Input
                            placeholder="https://example.com"
                            value={formData.website || ''}
                            onChange={(e) => handleInputChange('website', e.target.value)}
                            className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-2 block">Phone Number</label>
                        <Input
                            type="tel"
                            placeholder="+1 (555) 123-4567"
                            value={formData.phone || ''}
                            onChange={(e) => handleInputChange('phone', e.target.value)}
                            className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-2 block">Company Email</label>
                        <Input
                            type="email"
                            placeholder="contact@example.com"
                            value={formData.email || ''}
                            onChange={(e) => handleInputChange('email', e.target.value)}
                            className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                            <MapPin size={16} className="text-indigo-600" /> Location / HQ Address
                        </label>
                        <Input
                            placeholder="e.g. San Francisco, CA, USA or New York"
                            value={formData.location || ''}
                            onChange={(e) => {
                                handleInputChange('location', e.target.value)
                                // Auto-parse city and country from location
                                const parsed = parseLocation(e.target.value)
                                if (parsed.city) handleInputChange('city', parsed.city)
                                if (parsed.country) handleInputChange('country', parsed.country)
                            }}
                            className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                        />
                        <p className="text-xs text-gray-500 mt-2">💡 Tip: Enter "City, State, Country" (e.g., "San Francisco, CA, USA")</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-2 block">City</label>
                            <Input
                                placeholder="City"
                                value={formData.city || ''}
                                onChange={(e) => handleInputChange('city', e.target.value)}
                                className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>

                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-2 block">Country</label>
                            <select
                                value={formData.country || ''}
                                onChange={(e) => handleInputChange('country', e.target.value)}
                                className="rounded-lg border border-gray-200 focus:ring-indigo-500 focus:border-indigo-500 px-3 py-2 w-full"
                            >
                                <option value="">Select Country</option>
                                <option value="India">🇮🇳 India</option>
                                <option value="United States">🇺🇸 United States</option>
                                <option value="United Kingdom">🇬🇧 United Kingdom</option>
                                <option value="Canada">🇨🇦 Canada</option>
                                <option value="Australia">🇦🇺 Australia</option>
                                <option value="Germany">🇩🇪 Germany</option>
                                <option value="France">🇫🇷 France</option>
                                <option value="Japan">🇯🇵 Japan</option>
                                <option value="China">🇨🇳 China</option>
                                <option value="Singapore">🇸🇬 Singapore</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                        <div>
                            <label className="text-sm font-bold text-gray-700 mb-2 block flex items-center gap-2">
                                <Linkedin size={16} className="text-indigo-600" /> LinkedIn
                            </label>
                            <Input
                                placeholder="linkedin.com/company/..."
                                value={formData.socialLinks?.linkedin || ''}
                                onChange={(e) => handleInputChange('socialLinks.linkedin', e.target.value)}
                                className="rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Company Description */}
            <Card className="rounded-2xl border-gray-100 bg-white shadow-sm hover:shadow-md transition-all">
                <CardHeader>
                    <CardTitle className="text-base font-bold flex items-center gap-2">
                        <FileText size={18} className="text-indigo-600" /> About Your Company
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Textarea
                        placeholder="Tell us about your company, mission, and culture..."
                        value={formData.about || ''}
                        onChange={(e) => handleInputChange('about', e.target.value)}
                        maxLength={2000}
                        className="rounded-lg h-40 resize-none border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                    <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>Maximum 2000 characters</span>
                        <span className="font-semibold text-indigo-600">{(formData.about || '').length} / 2000</span>
                    </div>
                </CardContent>
            </Card>

            {/* Save Button - Bottom */}
            <div className="flex gap-3 justify-end pt-6 border-t border-gray-100">
                <Button
                    onClick={handleCancel}
                    variant="outline"
                    className="rounded-xl border-indigo-200 text-indigo-600 font-bold hover:bg-indigo-50 transition-colors"
                >
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-indigo-600 text-white font-bold rounded-xl px-8 hover:bg-indigo-700 disabled:bg-indigo-400 transition-colors"
                >
                    <>
                        {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
                        {saving ? 'Saving...' : 'Save Changes'}
                    </>
                </Button>
            </div>
        </div>
    )
}
