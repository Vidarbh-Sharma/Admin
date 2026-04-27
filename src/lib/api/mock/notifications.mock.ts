export interface Notification {
    id: string
    type: 'NEW_APPLICATION' | 'STATUS_UPDATE' | 'EXPIRING_SOON' | 'INFO'
    title: string
    message: string
    isRead: boolean
    created_at: string
    link: string
}

export const mockNotifications: Notification[] = [
    {
        id: '1',
        type: 'NEW_APPLICATION',
        title: 'New Application Received',
        message: 'Sarah Johnson applied for "Senior Frontend Engineer" position',
        isRead: false,
        created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        link: '/employer/applicants/1'
    },
    {
        id: '2',
        type: 'STATUS_UPDATE',
        title: 'Application Status Updated',
        message: 'Mike Chen has been shortlisted for "Product Manager" role',
        isRead: false,
        created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        link: '/employer/applicants/2'
    },
    {
        id: '3',
        type: 'EXPIRING_SOON',
        title: 'Job Post Expiring Soon',
        message: '"UX/UI Designer" position expires in 3 days',
        isRead: true,
        created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
        link: '/employer/jobs/3'
    },
    {
        id: '4',
        type: 'NEW_APPLICATION',
        title: 'New Application Received',
        message: 'Emma Davis applied for "Backend Developer" position',
        isRead: true,
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        link: '/employer/applicants/3'
    },
    {
        id: '5',
        type: 'INFO',
        title: 'Profile Update Reminder',
        message: 'Complete your company profile to attract more candidates',
        isRead: true,
        created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        link: '/employer/company'
    },
]
