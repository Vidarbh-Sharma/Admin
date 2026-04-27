// Mock Data - For testing without backend API

export const mockJobs = [
    {
        id: 1,
        title: "Senior Full Stack Engineer",
        description: "We are looking for an experienced Full Stack Engineer to join our team. You will work on building scalable web applications using modern technologies like React, Node.js, and PostgreSQL.",
        location: "San Francisco, CA",
        job_type: "full-time",
        experience_level: "Senior",
        salary_min: 150000,
        salary_max: 200000,
        currency: "USD",
        status: "published",
        company: {
            id: 1,
            name: "TechCorp Solutions",
            logo: "https://via.placeholder.com/100"
        },
        created_at: "2024-04-10T10:00:00Z"
    },
    {
        id: 2,
        title: "Product Manager",
        description: "Lead product strategy and vision. Work cross-functionally with engineering, design, and marketing teams to deliver innovative products.",
        location: "New York, NY",
        job_type: "full-time",
        experience_level: "Mid-Level",
        salary_min: 120000,
        salary_max: 160000,
        currency: "USD",
        status: "published",
        company: {
            id: 1,
            name: "TechCorp Solutions",
            logo: "https://via.placeholder.com/100"
        },
        created_at: "2024-04-12T10:00:00Z"
    },
    {
        id: 3,
        title: "UX/UI Designer",
        description: "Design beautiful and intuitive user interfaces. Create wireframes, mockups, and prototypes for our web and mobile applications.",
        location: "Austin, TX",
        job_type: "full-time",
        experience_level: "Mid-Level",
        salary_min: 90000,
        salary_max: 130000,
        currency: "USD",
        status: "published",
        company: {
            id: 1,
            name: "TechCorp Solutions",
            logo: "https://via.placeholder.com/100"
        },
        created_at: "2024-04-11T10:00:00Z"
    },
    {
        id: 4,
        title: "Frontend Developer",
        description: "Build responsive and interactive user interfaces. Work with React, TypeScript, and modern CSS frameworks.",
        location: "Remote",
        job_type: "full-time",
        experience_level: "Junior",
        salary_min: 70000,
        salary_max: 100000,
        currency: "USD",
        status: "published",
        company: {
            id: 2,
            name: "WebDynamics Inc",
            logo: "https://via.placeholder.com/100"
        },
        created_at: "2024-04-13T10:00:00Z"
    },
    {
        id: 5,
        title: "Data Analyst",
        description: "Analyze data and provide insights to drive business decisions. Experience with SQL, Python, and data visualization tools required.",
        location: "Boston, MA",
        job_type: "full-time",
        experience_level: "Mid-Level",
        salary_min: 100000,
        salary_max: 140000,
        currency: "USD",
        status: "published",
        company: {
            id: 2,
            name: "WebDynamics Inc",
            logo: "https://via.placeholder.com/100"
        },
        created_at: "2024-04-09T10:00:00Z"
    },
    {
        id: 6,
        title: "DevOps Engineer",
        description: "Manage cloud infrastructure and deployment pipelines. Experience with AWS, Docker, and Kubernetes required.",
        location: "Seattle, WA",
        job_type: "full-time",
        experience_level: "Senior",
        salary_min: 140000,
        salary_max: 180000,
        currency: "USD",
        status: "published",
        company: {
            id: 2,
            name: "WebDynamics Inc",
            logo: "https://via.placeholder.com/100"
        },
        created_at: "2024-04-08T10:00:00Z"
    }
]

export const mockApplications = [
    {
        id: 1,
        candidate: {
            id: 1,
            email: "john.smith@example.com",
            full_name: "John Smith",
            phone_number: "+1 (555) 123-4567"
        },
        job: {
            id: 1,
            title: "Senior Full Stack Engineer"
        },
        status: "new",
        cover_letter: "I am very interested in this position. With 8 years of experience in full stack development...",
        resume_file: "https://via.placeholder.com/resume.pdf",
        employer_notes: "",
        rating: 0,
        interview_date: null,
        interview_notes: "",
        created_at: "2024-04-05T10:00:00Z"
    },
    {
        id: 2,
        candidate: {
            id: 2,
            email: "sarah.johnson@example.com",
            full_name: "Sarah Johnson",
            phone_number: "+1 (555) 234-5678"
        },
        job: {
            id: 2,
            title: "Product Manager"
        },
        status: "under-review",
        cover_letter: "Excited to apply for the Product Manager role. I have successfully launched 5 products...",
        resume_file: "https://via.placeholder.com/resume.pdf",
        employer_notes: "Good experience, needs follow-up discussion",
        rating: 4,
        interview_date: "2024-04-25",
        interview_notes: "First round completed, moving to final round",
        created_at: "2024-04-04T10:00:00Z"
    },
    {
        id: 3,
        candidate: {
            id: 3,
            email: "mike.wilson@example.com",
            full_name: "Mike Wilson",
            phone_number: "+1 (555) 345-6789"
        },
        job: {
            id: 3,
            title: "UX/UI Designer"
        },
        status: "shortlisted",
        cover_letter: "As a UX/UI designer with 6 years of experience, I am confident I can make an impact...",
        resume_file: "https://via.placeholder.com/resume.pdf",
        employer_notes: "Strong design portfolio, interview scheduled",
        rating: 5,
        interview_date: "2024-04-20",
        interview_notes: "Excellent design sense, good communication",
        created_at: "2024-04-03T10:00:00Z"
    },
    {
        id: 4,
        candidate: {
            id: 4,
            email: "emily.brown@example.com",
            full_name: "Emily Brown",
            phone_number: "+1 (555) 456-7890"
        },
        job: {
            id: 1,
            title: "Senior Full Stack Engineer"
        },
        status: "hired",
        cover_letter: "I am excited to bring my expertise to your team...",
        resume_file: "https://via.placeholder.com/resume.pdf",
        employer_notes: "Excellent fit, hired on 04/15",
        rating: 5,
        interview_date: "2024-04-12",
        interview_notes: "Perfect candidate, offered position",
        created_at: "2024-04-02T10:00:00Z"
    },
    {
        id: 5,
        candidate: {
            id: 5,
            email: "david.lee@example.com",
            full_name: "David Lee",
            phone_number: "+1 (555) 567-8901"
        },
        job: {
            id: 2,
            title: "Product Manager"
        },
        status: "offered",
        cover_letter: "With my background in B2B product management, I am confident...",
        resume_file: "https://via.placeholder.com/resume.pdf",
        employer_notes: "Offered position, awaiting response",
        rating: 4,
        interview_date: "2024-04-18",
        interview_notes: "Strong candidate, sent offer",
        created_at: "2024-04-01T10:00:00Z"
    },
    {
        id: 6,
        candidate: {
            id: 6,
            email: "jessica.martinez@example.com",
            full_name: "Jessica Martinez",
            phone_number: "+1 (555) 678-9012"
        },
        job: {
            id: 4,
            title: "Frontend Developer"
        },
        status: "rejected",
        cover_letter: "I am passionate about frontend development...",
        resume_file: "https://via.placeholder.com/resume.pdf",
        employer_notes: "Doesn't meet experience requirements",
        rating: 2,
        interview_date: null,
        interview_notes: "Below required skill level",
        created_at: "2024-03-31T10:00:00Z"
    }
]

export function getMockApplications() {
    // Try to get from localStorage first (user submissions)
    try {
        const stored = localStorage.getItem('mockApplications')
        if (stored) {
            return JSON.parse(stored)
        }
    } catch (err) {
        console.error('Failed to read mock applications from localStorage:', err)
    }
    return mockApplications
}

export function saveMockApplication(application: any) {
    try {
        const existing = getMockApplications()
        const newApp = {
            ...application,
            id: Math.max(...existing.map((a: any) => a.id), 0) + 1
        }
        const updated = [...existing, newApp]
        localStorage.setItem('mockApplications', JSON.stringify(updated))
        return newApp
    } catch (err) {
        console.error('Failed to save mock application:', err)
        return application
    }
}
