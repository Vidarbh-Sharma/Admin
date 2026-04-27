// LocalStorage-based Authentication System
// Works without backend - perfect for development/testing

export interface AuthUser {
    id: number
    email: string
    full_name: string
    phone_number?: string
    role: 'ADMIN' | 'COMPANY_ADMIN' | 'RECRUITER' | 'CANDIDATE'
    company_name?: string
    company_logo?: string
}

export interface CompanyProfile {
    id: number
    name: string
    logo?: string
    description?: string
    website?: string
    location?: string
    industry?: string
}

// Default users
const DEFAULT_USERS = [
    {
        id: 1,
        email: 'admin@hrms.com',
        password: 'admin123',
        full_name: 'Admin User',
        role: 'ADMIN' as const,
        phone_number: '+1000000001'
    },
    {
        id: 2,
        email: 'company@hrms.com',
        password: 'company123',
        full_name: 'Company Admin',
        role: 'COMPANY_ADMIN' as const,
        phone_number: '+1000000002',
        company_name: 'TechCorp Inc'
    },
    {
        id: 3,
        email: 'recruiter@hrms.com',
        password: 'recruiter123',
        full_name: 'John Recruiter',
        role: 'RECRUITER' as const,
        phone_number: '+1000000003'
    },
    {
        id: 4,
        email: 'candidate@hrms.com',
        password: 'candidate123',
        full_name: 'Jane Candidate',
        role: 'CANDIDATE' as const,
        phone_number: '+1000000004'
    }
]

// Get all users from localStorage or defaults
const getAllUsers = () => {
    if (typeof window === 'undefined') return DEFAULT_USERS
    const stored = localStorage.getItem('hrms_users')
    return stored ? JSON.parse(stored) : DEFAULT_USERS
}

// Save users to localStorage
const saveUsers = (users: any[]) => {
    if (typeof window === 'undefined') return
    localStorage.setItem('hrms_users', JSON.stringify(users))
}

/**
 * Register new user
 */
export const registerUserLocal = async (data: {
    email: string
    password: string
    password_confirm: string
    full_name: string
    phone_number?: string
    account_type: 'ADMIN' | 'COMPANY_ADMIN' | 'RECRUITER' | 'CANDIDATE'
}) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    if (data.password !== data.password_confirm) {
        return {
            success: false,
            error: 'Passwords do not match',
            message: 'Passwords do not match'
        }
    }

    const users = getAllUsers()

    // Check if email exists
    if (users.some((u: any) => u.email === data.email)) {
        return {
            success: false,
            error: 'Email already registered',
            message: 'Email already registered'
        }
    }

    // Create new user
    const newUser = {
        id: Math.max(...users.map((u: any) => u.id), 0) + 1,
        email: data.email,
        password: data.password,
        full_name: data.full_name,
        phone_number: data.phone_number || '',
        role: data.account_type,
        company_name: data.account_type === 'COMPANY_ADMIN' ? data.full_name + "'s Company" : undefined
    }

    users.push(newUser)
    saveUsers(users)

    return {
        success: true,
        message: 'Account created successfully! Please login.',
        data: {
            id: newUser.id,
            email: newUser.email,
            full_name: newUser.full_name,
            role: newUser.role
        }
    }
}

/**
 * Login user
 */
export const loginUserLocal = async (email: string, password: string) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    const users = getAllUsers()
    const user = users.find((u: any) => u.email === email && u.password === password)

    if (!user) {
        return {
            success: false,
            error: 'Invalid email or password',
            message: 'Invalid email or password'
        }
    }

    // Generate tokens
    const accessToken = `token_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const refreshToken = `refresh_${Date.now()}_${Math.random().toString(36).slice(2)}`

    const authUser: AuthUser = {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        phone_number: user.phone_number,
        role: user.role,
        company_name: user.company_name
    }

    return {
        success: true,
        message: 'Login successful',
        data: {
            user: authUser,
            accessToken,
            refreshToken
        }
    }
}

/**
 * Reset password - send reset email (simulated)
 */
export const resetPasswordLocal = async (email: string) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    const users = getAllUsers()
    const user = users.find((u: any) => u.email === email)

    if (!user) {
        // For security, don't reveal if email exists
        return {
            success: true,
            message: 'If an account exists, password reset email has been sent'
        }
    }

    // In real app, send email with reset link
    // For now, store reset token in localStorage
    const resetToken = `reset_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const resetData = {
        email,
        token: resetToken,
        expiresAt: Date.now() + 3600000 // 1 hour
    }

    localStorage.setItem(`reset_${email}`, JSON.stringify(resetData))

    return {
        success: true,
        message: 'Password reset email sent (check browser console for token)'
    }
}

/**
 * Complete password reset
 */
export const completeResetLocal = async (email: string, newPassword: string, token: string) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    const resetData = localStorage.getItem(`reset_${email}`)
    if (!resetData) {
        return {
            success: false,
            error: 'Reset token not found'
        }
    }

    const parsed = JSON.parse(resetData)
    if (parsed.token !== token || parsed.expiresAt < Date.now()) {
        return {
            success: false,
            error: 'Reset token expired'
        }
    }

    // Update password
    const users = getAllUsers()
    const userIndex = users.findIndex((u: any) => u.email === email)
    if (userIndex === -1) {
        return {
            success: false,
            error: 'User not found'
        }
    }

    users[userIndex].password = newPassword
    saveUsers(users)
    localStorage.removeItem(`reset_${email}`)

    return {
        success: true,
        message: 'Password reset successful. Please login with your new password.'
    }
}

/**
 * Change password (logged in user)
 */
export const changePasswordLocal = async (email: string, oldPassword: string, newPassword: string) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    const users = getAllUsers()
    const userIndex = users.findIndex((u: any) => u.email === email)

    if (userIndex === -1) {
        return {
            success: false,
            error: 'User not found'
        }
    }

    if (users[userIndex].password !== oldPassword) {
        return {
            success: false,
            error: 'Current password is incorrect'
        }
    }

    users[userIndex].password = newPassword
    saveUsers(users)

    return {
        success: true,
        message: 'Password changed successfully'
    }
}

/**
 * Update company profile
 */
export const updateCompanyProfileLocal = async (userId: number, companyData: {
    company_name?: string
    company_logo?: string
    industry?: string
    website?: string
    description?: string
}) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300))

    if (typeof window === 'undefined') {
        return { success: false, error: 'Not available on server' }
    }

    const companies = JSON.parse(localStorage.getItem('hrms_companies') || '{}')

    companies[userId] = {
        ...companies[userId],
        ...companyData,
        updatedAt: new Date().toISOString()
    }

    localStorage.setItem('hrms_companies', JSON.stringify(companies))

    return {
        success: true,
        message: 'Company profile updated successfully',
        data: companies[userId]
    }
}

/**
 * Get company profile
 */
export const getCompanyProfileLocal = async (userId: number) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 200))

    if (typeof window === 'undefined') {
        return { success: false, error: 'Not available on server' }
    }

    const companies = JSON.parse(localStorage.getItem('hrms_companies') || '{}')
    const profile = companies[userId] || {}

    return {
        success: true,
        data: profile
    }
}
