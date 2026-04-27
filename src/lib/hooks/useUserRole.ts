'use client'

import { useEffect, useState } from 'react'

interface User {
    id: number
    email: string
    role: 'ADMIN' | 'COMPANY_ADMIN' | 'RECRUITER' | 'CANDIDATE'
    full_name: string
}

export const useUserRole = () => {
    const [user, setUser] = useState<User | null>(null)
    const [role, setRole] = useState<string | null>(null)

    useEffect(() => {
        try {
            const stored = localStorage.getItem('user')
            if (stored) {
                const userData = JSON.parse(stored)
                setUser(userData)
                setRole(userData.role)
            }
        } catch (e) {
            console.warn('Failed to load user role')
        }
    }, [])

    return {
        user,
        role,
        isAdmin: role === 'ADMIN',
        isCompanyAdmin: role === 'COMPANY_ADMIN',
        isRecruiter: role === 'RECRUITER',
        isCandidate: role === 'CANDIDATE',
        isLoaded: role !== null
    }
}
