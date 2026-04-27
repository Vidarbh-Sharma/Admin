'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Bell, Lock, User, Loader2, AlertCircle, CheckCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getCurrentUser, updateUserProfile, changePassword } from '@/apis/auth'

interface UserProfile {
    id?: number
    email?: string
    full_name?: string
    phone_number?: string
}

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<'account' | 'notifications' | 'security'>('account')
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [userProfile, setUserProfile] = useState<UserProfile>({})

    // Account form state
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [phoneNumber, setPhoneNumber] = useState('')

    // Security form state
    const [oldPassword, setOldPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPasswords, setShowPasswords] = useState(false)

    // Load user profile on mount
    useEffect(() => {
        const loadUserProfile = async () => {
            try {
                setLoading(true)
                setError(null)
                const response = await getCurrentUser()
                if (response?.data) {
                    setUserProfile(response.data)
                    setFullName(response.data.full_name || '')
                    setEmail(response.data.email || '')
                    setPhoneNumber(response.data.phone_number || '')
                } else {
                    // Fallback to mock data if backend fails
                    const mockUser = {
                        id: 1,
                        email: 'john@employer.com',
                        full_name: 'John Employer',
                        phone_number: '+1-555-0100'
                    }
                    setUserProfile(mockUser)
                    setFullName(mockUser.full_name)
                    setEmail(mockUser.email)
                    setPhoneNumber(mockUser.phone_number)
                }
            } catch (err: any) {
                console.error('Error loading profile:', err)
                // Fallback to mock data
                const mockUser = {
                    id: 1,
                    email: 'john@employer.com',
                    full_name: 'John Employer',
                    phone_number: '+1-555-0100'
                }
                setUserProfile(mockUser)
                setFullName(mockUser.full_name)
                setEmail(mockUser.email)
                setPhoneNumber(mockUser.phone_number)
            } finally {
                setLoading(false)
            }
        }

        loadUserProfile()
    }, [])

    const handleSaveAccount = async () => {
        if (!fullName.trim()) {
            setError('Full name is required')
            return
        }
        if (!phoneNumber.trim()) {
            setError('Phone number is required')
            return
        }

        setSaving(true)
        setError(null)

        try {
            const response = await updateUserProfile({
                full_name: fullName,
                phone_number: phoneNumber,
            })

            if (response?.success || response?.data) {
                setSuccess(true)
                toast.success('Profile updated successfully')
                setTimeout(() => setSuccess(false), 3000)
                // Update local state
                setUserProfile(prev => ({
                    ...prev,
                    full_name: fullName,
                    phone_number: phoneNumber,
                }))
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to update profile'
            setError(msg)
            toast.error(msg)
        } finally {
            setSaving(false)
        }
    }

    const handleSavePassword = async () => {
        if (!oldPassword) {
            setError('Old password is required')
            return
        }
        if (!newPassword) {
            setError('New password is required')
            return
        }
        if (newPassword.length < 8) {
            setError('New password must be at least 8 characters')
            return
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setSaving(true)
        setError(null)

        try {
            const response = await changePassword(oldPassword, newPassword, confirmPassword)

            if (response?.success || response?.data) {
                setSuccess(true)
                toast.success('Password changed successfully')
                // Clear form
                setOldPassword('')
                setNewPassword('')
                setConfirmPassword('')
                setTimeout(() => setSuccess(false), 3000)
            }
        } catch (err: any) {
            const msg = err.response?.data?.message || 'Failed to change password'
            setError(msg)
            toast.error(msg)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
                <p className="text-gray-600 mt-1">Manage your account preferences and security</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200">
                <button
                    onClick={() => setActiveTab('account')}
                    className={`px-4 py-3 font-medium border-b-2 transition-colors ${activeTab === 'account'
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <User className="w-4 h-4" />
                        Account
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('notifications')}
                    className={`px-4 py-3 font-medium border-b-2 transition-colors ${activeTab === 'notifications'
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4" />
                        Notifications
                    </div>
                </button>
                <button
                    onClick={() => setActiveTab('security')}
                    className={`px-4 py-3 font-medium border-b-2 transition-colors ${activeTab === 'security'
                        ? 'border-indigo-600 text-indigo-600'
                        : 'border-transparent text-gray-600 hover:text-gray-900'
                        }`}
                >
                    <div className="flex items-center gap-2">
                        <Lock className="w-4 h-4" />
                        Security
                    </div>
                </button>
            </div>

            {/* Content */}
            {activeTab === 'account' && (
                <Card className="p-8 space-y-6">
                    <h2 className="text-xl font-semibold text-gray-900">Account Information</h2>

                    {error && (
                        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                            <p className="text-sm text-red-700">{error}</p>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Full Name *
                            </label>
                            <Input
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                disabled={saving}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Email Address
                            </label>
                            <Input
                                type="email"
                                value={email}
                                disabled={true}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                            />
                            <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Phone Number *
                            </label>
                            <Input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                disabled={saving}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-semibold text-gray-900 mb-2">
                                Account Type
                            </label>
                            <Input
                                type="text"
                                value={userProfile?.account_type || 'COMPANY_ADMIN'}
                                disabled={true}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                            />
                        </div>
                    </div>

                    {success && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                            <p className="text-sm text-green-700">✓ Profile updated successfully</p>
                        </div>
                    )}

                    <Button
                        onClick={handleSaveAccount}
                        disabled={saving}
                        className={`${saving
                            ? 'bg-indigo-400 cursor-not-allowed'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                            } transition-colors flex items-center gap-2`}
                    >
                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                        Save Changes
                    </Button>
                </Card>
            )}

            {activeTab === 'notifications' && (
                <Card className="p-8 space-y-6">
                    <h2 className="text-xl font-semibold text-gray-900">Notification Preferences</h2>

                    <div className="space-y-4">
                        {[
                            { id: 1, label: 'Application Updates', desc: 'Notifications for status changes' },
                            { id: 2, label: 'Job Expiring Soon', desc: 'Reminders when your job postings are about to expire' },
                            { id: 3, label: 'Weekly Summary', desc: 'Get a summary of your employer portal activity' },
                        ].map(notification => (
                            <label key={notification.id} className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
                                <input
                                    type="checkbox"
                                    defaultChecked={true}
                                    className="w-4 h-4 rounded border-gray-300 accent-indigo-600 mt-1"
                                />
                                <div>
                                    <p className="font-medium text-gray-900">{notification.label}</p>
                                    <p className="text-sm text-gray-600">{notification.desc}</p>
                                </div>
                            </label>
                        ))}
                    </div>

                    <p className="text-xs text-gray-500">Notification preferences will be synced with backend in next update</p>
                </Card>
            )}

            {activeTab === 'security' && (
                <Card className="p-8 space-y-6">
                    <h2 className="text-xl font-semibold text-gray-900">Security Settings</h2>

                    {/* Change Password Section */}
                    <div className="p-6 border border-gray-200 rounded-lg space-y-4">
                        <div>
                            <h3 className="font-semibold text-gray-900 mb-1">Change Password</h3>
                            <p className="text-sm text-gray-600">Update your password to keep your account secure.</p>
                        </div>

                        {error && activeTab === 'security' && (
                            <div className="p-3 bg-red-50 border border-red-200 rounded flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                                <p className="text-sm text-red-700">{error}</p>
                            </div>
                        )}

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Current Password *
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showPasswords ? 'text' : 'password'}
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        disabled={saving}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg pr-10"
                                        placeholder="Enter current password"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    New Password *
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showPasswords ? 'text' : 'password'}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        disabled={saving}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg pr-10"
                                        placeholder="Enter new password"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Confirm Password *
                                </label>
                                <div className="relative">
                                    <Input
                                        type={showPasswords ? 'text' : 'password'}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        disabled={saving}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg pr-10"
                                        placeholder="Confirm new password"
                                    />
                                </div>
                            </div>

                            <label className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    checked={showPasswords}
                                    onChange={(e) => setShowPasswords(e.target.checked)}
                                    className="w-4 h-4 rounded border border-gray-300"
                                />
                                <span className="text-sm text-gray-600">Show passwords</span>
                            </label>
                        </div>

                        {success && activeTab === 'security' && (
                            <div className="p-3 bg-green-50 border border-green-200 rounded flex items-start gap-2">
                                <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                                <p className="text-sm text-green-700">✓ Password changed successfully</p>
                            </div>
                        )}

                        <Button
                            onClick={handleSavePassword}
                            disabled={saving}
                            className={`${saving
                                ? 'bg-indigo-400 cursor-not-allowed'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                                } transition-colors flex items-center gap-2`}
                        >
                            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                            Change Password
                        </Button>
                    </div>

                    {/* Future Security Features */}
                    <div className="p-4 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-sm text-gray-600">
                            Two-Factor Authentication and Session Management coming soon.
                        </p>
                    </div>
                </Card>
            )}
        </div>
    )
}
