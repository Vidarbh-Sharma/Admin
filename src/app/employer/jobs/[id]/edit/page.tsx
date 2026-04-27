'use client'

import React, { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, ArrowLeft, Save } from 'lucide-react'
import { getJobsList, updateJobFull } from '@/apis/job'

export default function EditJobPage() {
    const params = useParams()
    const router = useRouter()
    const jobId = params.id as string

    const [job, setJob] = useState<any | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        qualifications: '',
        job_type: 'full-time',
        location: '',
        experience_level: 'mid',
        salary_min: '',
        salary_max: '',
        currency: 'INR',
    })

    // Load job details
    useEffect(() => {
        const loadJob = async () => {
            try {
                setLoading(true)
                // Since getJobDetail has issues, fetch from list and filter
                const response = await getJobsList({ page_size: 100 })
                if (response.success) {
                    const foundJob = response.data.items?.find(
                        (j: any) => String(j.id) === String(jobId)
                    )
                    if (foundJob) {
                        setJob(foundJob)
                        setFormData({
                            title: foundJob.title || '',
                            description: foundJob.description || '',
                            qualifications: foundJob.qualifications || '',
                            job_type: foundJob.job_type || 'full-time',
                            location: foundJob.location || '',
                            experience_level: foundJob.experience_level || 'mid',
                            salary_min: foundJob.salary_min?.toString() || '',
                            salary_max: foundJob.salary_max?.toString() || '',
                            currency: foundJob.currency || 'INR',
                        })
                    } else {
                        toast.error('Job not found')
                        router.push('/employer/jobs')
                    }
                }
            } catch (error) {
                toast.error('Failed to load job')
                console.error(error)
            } finally {
                setLoading(false)
            }
        }

        loadJob()
    }, [jobId])

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!formData.title.trim() || !formData.location.trim()) {
            toast.error('Title and Location are required')
            return
        }

        try {
            setSaving(true)
            const updateData = {
                title: formData.title,
                description: formData.description,
                qualifications: formData.qualifications,
                job_type: formData.job_type,
                location: formData.location,
                experience_level: formData.experience_level,
                salary_min: formData.salary_min ? parseInt(formData.salary_min) : undefined,
                salary_max: formData.salary_max ? parseInt(formData.salary_max) : undefined,
                currency: formData.currency,
            }

            const response = await updateJobFull(jobId, updateData)

            if (response.success) {
                toast.success('✅ Job updated successfully')
                setTimeout(() => {
                    router.push('/employer/jobs')
                }, 1000)
            } else {
                toast.error(response.message || 'Failed to update job')
            }
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Failed to save job')
            console.error(error)
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-indigo-600" />
                    <p className="text-gray-600">Loading job details...</p>
                </div>
            </div>
        )
    }

    if (!job) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p className="text-gray-600">Job not found</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-6">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <button
                        onClick={() => router.push('/employer/jobs')}
                        className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-semibold"
                    >
                        <ArrowLeft size={20} /> Back to Jobs
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Edit Job</h1>
                </div>

                {/* Form Card */}
                <Card className="bg-white shadow-lg rounded-2xl border-0">
                    <CardContent className="p-8">
                        <form onSubmit={handleSave} className="space-y-6">
                            {/* Title */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Job Title *
                                </label>
                                <Input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) =>
                                        setFormData({ ...formData, title: e.target.value })
                                    }
                                    placeholder="e.g., Senior React Developer"
                                    className="h-10 border border-gray-300 rounded-lg"
                                />
                            </div>

                            {/* Location */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Location *
                                </label>
                                <Input
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) =>
                                        setFormData({ ...formData, location: e.target.value })
                                    }
                                    placeholder="e.g., Pune, India"
                                    className="h-10 border border-gray-300 rounded-lg"
                                />
                            </div>

                            {/* Description */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Job Description
                                </label>
                                <Textarea
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                    placeholder="Describe the job role, responsibilities, and benefits..."
                                    rows={6}
                                    className="border border-gray-300 rounded-lg p-3"
                                />
                            </div>

                            {/* Qualifications */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 mb-2">
                                    Qualifications & Requirements
                                </label>
                                <Textarea
                                    value={formData.qualifications}
                                    onChange={(e) =>
                                        setFormData({ ...formData, qualifications: e.target.value })
                                    }
                                    placeholder="List required qualifications, skills, and experience..."
                                    rows={6}
                                    className="border border-gray-300 rounded-lg p-3"
                                />
                            </div>

                            {/* Grid Section */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Job Type */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Job Type
                                    </label>
                                    <select
                                        value={formData.job_type}
                                        onChange={(e) =>
                                            setFormData({ ...formData, job_type: e.target.value })
                                        }
                                        className="w-full h-10 px-3 border border-gray-300 rounded-lg bg-white"
                                    >
                                        <option value="full-time">Full-time</option>
                                        <option value="part-time">Part-time</option>
                                        <option value="contract">Contract</option>
                                        <option value="internship">Internship</option>
                                        <option value="freelance">Freelance</option>
                                    </select>
                                </div>

                                {/* Experience Level */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Experience Level
                                    </label>
                                    <select
                                        value={formData.experience_level}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                experience_level: e.target.value,
                                            })
                                        }
                                        className="w-full h-10 px-3 border border-gray-300 rounded-lg bg-white"
                                    >
                                        <option value="entry">Entry Level</option>
                                        <option value="mid">Mid Level</option>
                                        <option value="senior">Senior Level</option>
                                        <option value="executive">Executive</option>
                                    </select>
                                </div>

                                {/* Salary Min */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Minimum Salary
                                    </label>
                                    <Input
                                        type="number"
                                        value={formData.salary_min}
                                        onChange={(e) =>
                                            setFormData({ ...formData, salary_min: e.target.value })
                                        }
                                        placeholder="e.g., 50000"
                                        className="h-10 border border-gray-300 rounded-lg"
                                    />
                                </div>

                                {/* Salary Max */}
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Maximum Salary
                                    </label>
                                    <Input
                                        type="number"
                                        value={formData.salary_max}
                                        onChange={(e) =>
                                            setFormData({ ...formData, salary_max: e.target.value })
                                        }
                                        placeholder="e.g., 150000"
                                        className="h-10 border border-gray-300 rounded-lg"
                                    />
                                </div>

                                {/* Currency */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2">
                                        Currency
                                    </label>
                                    <select
                                        value={formData.currency}
                                        onChange={(e) =>
                                            setFormData({ ...formData, currency: e.target.value })
                                        }
                                        className="w-full h-10 px-3 border border-gray-300 rounded-lg bg-white"
                                    >
                                        <option value="INR">INR (₹)</option>
                                        <option value="USD">USD ($)</option>
                                        <option value="EUR">EUR (€)</option>
                                        <option value="GBP">GBP (£)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Buttons */}
                            <div className="flex gap-4 pt-6 border-t">
                                <Button
                                    type="button"
                                    onClick={() => router.push('/employer/jobs')}
                                    variant="outline"
                                    className="flex-1 h-11 rounded-lg"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    disabled={saving}
                                    className="flex-1 h-11 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={16} className="mr-2 animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={16} className="mr-2" />
                                            Save Changes
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
