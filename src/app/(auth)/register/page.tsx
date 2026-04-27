'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Eye, EyeOff, Loader2, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react'
import { toast } from 'sonner'
import { registerUser } from '@/apis/auth'

type PasswordStrength = 'weak' | 'medium' | 'strong'

const getPasswordStrength = (password: string): PasswordStrength => {
    if (!password) return 'weak'

    let strength = 0
    if (password.length >= 8) strength++
    if (password.length >= 12) strength++
    if (/[A-Z]/.test(password)) strength++
    if (/[a-z]/.test(password)) strength++
    if (/[0-9]/.test(password)) strength++
    if (/[^A-Za-z0-9]/.test(password)) strength++

    if (strength >= 5) return 'strong'
    if (strength >= 3) return 'medium'
    return 'weak'
}

const strengthConfig = {
    weak: { color: 'bg-red-500', text: 'Weak', label: 'text-red-700' },
    medium: { color: 'bg-amber-500', text: 'Medium', label: 'text-amber-700' },
    strong: { color: 'bg-green-500', text: 'Strong', label: 'text-green-700' },
}


export default function RegisterPage() {
    const router = useRouter()
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [agreedToTerms, setAgreedToTerms] = useState(false)
    const [showVerifyLink, setShowVerifyLink] = useState(false)

    const [formData, setFormData] = useState({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'COMPANY_ADMIN',
    })

    const passwordStrength = getPasswordStrength(formData.password)
    const passwordsMatch = formData.password === formData.confirmPassword && formData.password.length > 0

    const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, role: e.target.value }))
        setError(null)
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        setFormData(prev => ({ ...prev, [name]: value }))
        setError(null)
    }

    const validateAccountStep = (): boolean => {
        if (!formData.fullName.trim()) {
            setError('Please enter your full name')
            return false
        }

        if (!formData.email.trim()) {
            setError('Please enter your email address')
            return false
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            setError('Please enter a valid email address')
            return false
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters long')
            return false
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match')
            return false
        }

        if (!agreedToTerms) {
            setError('You must agree to the Terms and Privacy Policy')
            return false
        }

        return true
    }

    const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setError(null)

        if (!validateAccountStep()) {
            return
        }

        setIsLoading(true)

        try {
            const response = await registerUser({
                email: formData.email,
                password: formData.password,
                password_confirm: formData.confirmPassword,
                full_name: formData.fullName,
                phone_number: '+10000000000',
                account_type: formData.role as 'ADMIN' | 'COMPANY_ADMIN' | 'RECRUITER' | 'CANDIDATE',
            })

            console.log('📝 Register response:', response)

            if (response?.success === true) {
                toast.success('Account created! Please verify your email.')
                router.push('/auth/verify')
            } else if (response?.error) {
                setError(response.error)
                toast.error(response.error)
            } else if (response?.message && !response.success) {
                setError(response.message)
                toast.error(response.message)
            } else {
                setError('Registration failed')
                toast.error('Registration failed')
            }
        } catch (err: any) {
            console.error('❌ Register error:', err)
            let msg = 'Registration error'

            if (err.response?.data?.error) {
                msg = err.response.data.error
            } else if (err.response?.data?.message) {
                msg = err.response.data.message
            } else if (err.response?.data?.detail) {
                msg = err.response.data.detail
            } else if (err.response?.data?.email) {
                msg = Array.isArray(err.response.data.email)
                    ? err.response.data.email[0]
                    : err.response.data.email
            } else if (err.message) {
                msg = err.message
            }

            setError(msg)
            toast.error(msg)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {showVerifyLink && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl flex flex-col items-center gap-2">
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                    <p className="text-base text-blue-700 font-semibold">Account created! Please verify your email.</p>
                    <Link href="/auth/verify" className="mt-2 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-semibold">Verify Email (OTP)</Link>
                </div>
            )}
            {/* Header */}
            <div className="text-center">
                <img src="/images/login.png" alt="Logo" className="w-32 h-32 mx-auto object-contain" />
                <h1 className="text-3xl font-black text-gray-900 mb-2">Create Your Account</h1>
                <p className="text-gray-600">Sign up as an employer to post jobs and find talent</p>
            </div>

            {/* Card */}
            <Card className="rounded-3xl border-gray-100 shadow-xl overflow-hidden bg-white">
                <CardContent className="p-8">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    <form onSubmit={(e) => { e.preventDefault(); handleRegister(e) }} className="space-y-5">
                        {/* Account Details */}
                        <>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2 text-center">Account Details</label>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
                                <Input
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    placeholder="John Doe"
                                    required
                                    disabled={isLoading}
                                    className="h-12 rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Work Email</label>
                                <Input
                                    name="email"
                                    type="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@company.com"
                                    required
                                    disabled={isLoading}
                                    className="h-12 rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                                />
                                <p className="text-xs text-gray-500 mt-2">Use your company email for best results</p>
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Password</label>
                                <div className="relative mb-3">
                                    <Input
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                        disabled={isLoading}
                                        className="h-12 rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        disabled={isLoading}
                                    >
                                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>

                                {formData.password && (
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all ${strengthConfig[passwordStrength].color}`}
                                                    style={{ width: passwordStrength === 'weak' ? '33%' : passwordStrength === 'medium' ? '66%' : '100%' }}
                                                />
                                            </div>
                                            <span className={`text-xs font-bold ${strengthConfig[passwordStrength].label}`}>
                                                {strengthConfig[passwordStrength].text}
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Confirm Password</label>
                                <div className="relative">
                                    <Input
                                        name="confirmPassword"
                                        type={showConfirm ? 'text' : 'password'}
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                        placeholder="••••••••"
                                        required
                                        disabled={isLoading}
                                        className="h-12 rounded-lg border-gray-200 focus:ring-indigo-500 focus:border-indigo-500"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                        disabled={isLoading}
                                    >
                                        {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                    </button>
                                </div>
                                {formData.confirmPassword && (
                                    <p className={`text-xs mt-2 flex items-center gap-1 ${passwordsMatch ? 'text-green-600 font-semibold' : 'text-red-600'}`}>
                                        {passwordsMatch ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                                        {passwordsMatch ? 'Passwords match ✓' : 'Passwords do not match'}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">Select Your Role *</label>
                                <select
                                    value={formData.role}
                                    onChange={handleRoleChange}
                                    disabled={isLoading}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 font-medium hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <option value="COMPANY_ADMIN">Company Admin (HR/Owner)</option>
                                </select>
                                <p className="text-xs text-gray-500 mt-2">You can change this later in settings</p>
                            </div>

                            <div className="pt-3">
                                <label className="flex items-start gap-3 cursor-pointer group">
                                    <input
                                        type="checkbox"
                                        checked={agreedToTerms}
                                        onChange={(e) => setAgreedToTerms(e.target.checked)}
                                        disabled={isLoading}
                                        className="w-4 h-4 mt-1 accent-indigo-600 rounded cursor-pointer"
                                        required
                                    />
                                    <span className="text-sm text-gray-600">
                                        I agree to the <Link href="/terms" className="text-indigo-600 font-semibold hover:underline" target="_blank">Terms of Service</Link> and <Link href="/privacy" className="text-indigo-600 font-semibold hover:underline" target="_blank">Privacy Policy</Link>
                                    </span>
                                </label>
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading || !agreedToTerms}
                                className="w-full bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-bold h-12 rounded-xl mt-6 flex items-center justify-center gap-2"
                            >
                                Create Account
                                <ArrowRight size={18} />
                            </Button>
                        </>
                    </form>
                </CardContent>
            </Card>

            {/* Footer Link */}
            <div className="text-center text-sm text-gray-600">
                Already have an account?
                <Link href="/login" className="text-indigo-600 hover:text-indigo-700 font-semibold ml-2 hover:underline">
                    Sign in
                </Link>
            </div>
        </div>
    )
}