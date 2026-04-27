'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import {
    Briefcase, MapPin, DollarSign, ArrowLeft, ArrowRight,
    CheckCircle2, Info, Users, Calendar, EyeOff, Eye, AlertCircle, Loader2
} from 'lucide-react'
import Link from 'next/link'
import RichTextEditor from '@/components/employer/RichTextEditor'
import { toast } from 'sonner'
import { createJob, updateJobPartial, publishJob } from '@/apis/job'

export default function PostJobPage() {
    const router = useRouter()
    const [step, setStep] = useState(1)
    const [isSaved, setIsSaved] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [draftJobId, setDraftJobId] = useState<number | null>(null)

    const [formData, setFormData] = useState({
        title: '',
        job_type: 'full-time', // Changed from jobType to match API
        experience_level: 'mid', // Added for API
        location: '',
        is_remote: false, // Changed from workMode
        description: '',
        required_skills: [] as string[],
        qualifications: '',
        salary_min: '',
        salary_max: '',
        currency: 'INR',
        show_salary: true, // Changed naming
        expires_at: '' // Changed from deadline to match API
    })

    // 1. Browser Warning for Unsaved Changes
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (!isSaved) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [isSaved]);

    // 2. Auto-save Draft (30 Seconds)
    useEffect(() => {
        if (isSaved || !formData.title) return;
        const timer = setTimeout(async () => {
            try {
                // Create draft if no ID, or update if exists
                if (!draftJobId) {
                    const response = await createJob({
                        title: formData.title,
                        description: formData.description || 'To be completed',
                        job_type: formData.job_type as any,
                        location: formData.location,
                        is_remote: formData.is_remote,
                        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : undefined,
                        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : undefined,
                        currency: formData.currency,
                        experience_level: formData.experience_level as any,
                        qualifications: formData.qualifications,
                        required_skills: formData.required_skills,
                        status: 'draft',
                        expires_at: formData.expires_at || undefined
                    });
                    if (response.success && response.data?.id) {
                        setDraftJobId(response.data.id);
                        console.log('✅ Draft auto-saved:', response.data.id);
                    }
                } else {
                    // Update existing draft
                    await updateJobPartial(draftJobId, {
                        title: formData.title,
                        description: formData.description,
                        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : undefined,
                        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : undefined,
                    });
                    console.log('✅ Draft updated:', draftJobId);
                }
                setIsSaved(true);
                toast.success("Draft auto-saved");
            } catch (error) {
                console.error('❌ Auto-save error:', error);
                // Don't show error toast for auto-save failures
            }
        }, 30000);
        return () => clearTimeout(timer);
    }, [formData, isSaved, draftJobId]);

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }))
        setIsSaved(false)
    }

    const validateStep = (currentStep: number) => {
        if (currentStep === 1) {
            if (!formData.title || formData.title.length > 100) return false;
            if (!formData.is_remote && !formData.location) return false;
            return true;
        }
        if (currentStep === 2) {
            // Check all required fields on Step 2
            const descriptionValid = formData.description.replace(/<[^>]*>/g, '').length >= 100;
            const qualificationsValid = formData.qualifications.replace(/<[^>]*>/g, '').length >= 20;
            const salaryMinValid = formData.salary_min && parseFloat(formData.salary_min) > 0;
            const salaryMaxValid = formData.salary_max && parseFloat(formData.salary_max) > 0;
            const salaryRangeValid = salaryMinValid && salaryMaxValid && parseFloat(formData.salary_max) >= parseFloat(formData.salary_min);
            const deadlineValid = formData.expires_at; // Any date allowed (past or future)

            return descriptionValid && qualificationsValid && salaryRangeValid && deadlineValid;
        }
        return true;
    }

    const handlePublish = async () => {
        if (!validateStep(3)) {
            toast.error('Please complete all required fields');
            return;
        }

        setIsSubmitting(true);
        try {
            let jobId = draftJobId;

            // If no draft was created yet, create it now
            if (!jobId) {
                const createResponse = await createJob({
                    title: formData.title,
                    description: formData.description,
                    job_type: formData.job_type as any,
                    location: formData.location,
                    is_remote: formData.is_remote,
                    salary_min: formData.salary_min ? parseFloat(formData.salary_min) : undefined,
                    salary_max: formData.salary_max ? parseFloat(formData.salary_max) : undefined,
                    currency: formData.currency,
                    experience_level: formData.experience_level as any,
                    qualifications: formData.qualifications,
                    required_skills: formData.required_skills,
                    status: 'draft',
                    expires_at: formData.expires_at
                });

                if (!createResponse.success) {
                    toast.error(createResponse.message || 'Failed to create job');
                    return;
                }
                jobId = createResponse.data?.id;
            } else {
                // Update draft with final data
                const updateResponse = await updateJobPartial(jobId, {
                    title: formData.title,
                    description: formData.description,
                    job_type: formData.job_type,
                    location: formData.location,
                    is_remote: formData.is_remote,
                    salary_min: formData.salary_min ? parseFloat(formData.salary_min) : undefined,
                    salary_max: formData.salary_max ? parseFloat(formData.salary_max) : undefined,
                    currency: formData.currency,
                    experience_level: formData.experience_level,
                    qualifications: formData.qualifications,
                    required_skills: formData.required_skills,
                    expires_at: formData.expires_at
                });

                if (!updateResponse.success) {
                    toast.error(updateResponse.message || 'Failed to update job');
                    return;
                }
            }

            // Now publish the job
            if (jobId) {
                const publishResponse = await publishJob(jobId);
                if (publishResponse.success) {
                    toast.success('🎉 Job published successfully!');
                    router.push(`/employer/jobs/${jobId}`);
                } else {
                    toast.error(publishResponse.message || 'Failed to publish job');
                }
            }
        } catch (error: any) {
            console.error('❌ Publish error:', error);
            toast.error('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    }

    const handleSaveDraft = async () => {
        if (!formData.title) {
            toast.error('Job title is required');
            return;
        }

        setIsSubmitting(true);
        try {
            if (!draftJobId) {
                const response = await createJob({
                    title: formData.title,
                    description: formData.description || 'To be completed',
                    job_type: formData.job_type as any,
                    location: formData.location,
                    is_remote: formData.is_remote,
                    salary_min: formData.salary_min ? parseFloat(formData.salary_min) : undefined,
                    salary_max: formData.salary_max ? parseFloat(formData.salary_max) : undefined,
                    currency: formData.currency,
                    experience_level: formData.experience_level as any,
                    qualifications: formData.qualifications,
                    required_skills: formData.required_skills,
                    status: 'draft',
                    expires_at: formData.expires_at || undefined
                });

                if (response.success && response.data?.id) {
                    setDraftJobId(response.data.id);
                    toast.success('✅ Job saved as draft');
                } else {
                    toast.error(response.message || 'Failed to save draft');
                }
            } else {
                setIsSaved(true);
                toast.success('✅ Draft already saved');
            }
        } catch (error: any) {
            console.error('❌ Save draft error:', error);
            toast.error('Failed to save draft');
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 p-4 md:p-8 mb-20 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Post a New Vacancy</h1>
                    <div className="flex items-center gap-2 mt-1">
                        <span className={`h-2 w-2 rounded-full ${isSaved ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`} />
                        <p className="text-sm text-gray-500 font-medium">{isSaved ? 'Draft saved' : 'Unsaved changes...'}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border shadow-sm">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className={`h-10 w-10 rounded-xl flex items-center justify-center font-bold transition-all ${step === i ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-400'}`}>
                            {i}
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <Card className="rounded-[2.5rem] border-none shadow-xl bg-white overflow-hidden">
                        <CardContent className="p-8">

                            {/* STEP 1: BASICS */}
                            {step === 1 && (
                                <div className="space-y-6">
                                    <div className="space-y-2">
                                        <label className="text-sm font-bold text-gray-700 uppercase tracking-widest flex justify-between">
                                            Job Title * <span>{formData.title.length}/100</span>
                                        </label>
                                        <Input
                                            maxLength={100}
                                            className="h-14 rounded-2xl border-gray-100 bg-gray-50/50"
                                            placeholder="e.g. Senior Full Stack Developer"
                                            value={formData.title}
                                            onChange={(e) => handleInputChange('title', e.target.value)}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest">Job Type</label>
                                            <div className="flex flex-wrap gap-2">
                                                {['full-time', 'part-time', 'contract', 'temporary'].map((t) => (
                                                    <button
                                                        key={t}
                                                        onClick={() => handleInputChange('job_type', t)}
                                                        className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all capitalize ${formData.job_type === t
                                                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                                                            : 'border-gray-300 bg-white text-gray-700 hover:border-indigo-300'
                                                            }`}
                                                    >
                                                        {t.replace('-', ' ')}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest">Experience Level</label>
                                            <select className="w-full h-14 rounded-2xl border-gray-100 bg-gray-50/50 px-4" value={formData.experience_level} onChange={(e) => handleInputChange('experience_level', e.target.value)}>
                                                <option value="entry">Entry Level</option>
                                                <option value="mid">Mid Level</option>
                                                <option value="senior">Senior</option>
                                                <option value="executive">Executive</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest">Work Type</label>
                                            <div className="flex gap-3">
                                                <button
                                                    onClick={() => handleInputChange('is_remote', true)}
                                                    className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold border transition-all ${formData.is_remote
                                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                                        : 'border-gray-300 bg-white text-gray-700 hover:border-indigo-300'
                                                        }`}
                                                >
                                                    Remote
                                                </button>
                                                <button
                                                    onClick={() => handleInputChange('is_remote', false)}
                                                    className={`flex-1 px-4 py-3 rounded-xl text-sm font-bold border transition-all ${!formData.is_remote
                                                        ? 'bg-indigo-600 text-white border-indigo-600'
                                                        : 'border-gray-300 bg-white text-gray-700 hover:border-indigo-300'
                                                        }`}
                                                >
                                                    On-site
                                                </button>
                                            </div>
                                        </div>
                                        {!formData.is_remote && (
                                            <div className="space-y-2 animate-in slide-in-from-left-2">
                                                <label className="text-sm font-bold text-gray-700 uppercase tracking-widest">Location *</label>
                                                <Input className="h-14 rounded-2xl" placeholder="Noida, India" value={formData.location} onChange={(e) => handleInputChange('location', e.target.value)} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* STEP 2: DETAILS */}
                            {step === 2 && (
                                <div className="space-y-8 animate-in fade-in">
                                    <div className="space-y-4">
                                        <label className="text-sm font-bold text-gray-700 uppercase tracking-widest flex justify-between">
                                            1. Job Description * <span className={formData.description.length < 100 ? 'text-red-500' : 'text-green-500'}>Min 100 chars</span>
                                        </label>
                                        <RichTextEditor value={formData.description} onChange={(v) => handleInputChange('description', v)} />

                                        <label className="text-sm font-bold text-gray-700 uppercase tracking-widest flex justify-between">
                                            2. Qualifications/Requirements * <span className={formData.qualifications.replace(/<[^>]*>/g, '').length >= 20 ? 'text-green-500' : 'text-red-500'}>Min 20 chars</span>
                                        </label>
                                        <RichTextEditor value={formData.qualifications} onChange={(v) => handleInputChange('qualifications', v)} />
                                    </div>

                                    <div className="p-6 bg-gray-50 rounded-[2rem] space-y-6 border border-dashed border-gray-200">
                                        <div className="flex items-center justify-between">
                                            <label className="text-sm font-bold text-gray-700 uppercase">Salary & Deadline *</label>
                                            <Button
                                                onClick={() => handleInputChange('show_salary', !formData.show_salary)}
                                                variant="ghost"
                                                className="text-indigo-600 font-bold hover:bg-indigo-50 transition-colors"
                                            >
                                                {formData.show_salary ? <Eye size={18} className="mr-2" /> : <EyeOff size={18} className="mr-2" />}
                                                {formData.show_salary ? 'Publicly Visible' : 'Hidden'}
                                            </Button>
                                        </div>
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-600 flex justify-between">
                                                    Min <span className={formData.salary_min && parseFloat(formData.salary_min) > 0 ? 'text-green-500' : 'text-red-500'}>Required</span>
                                                </label>
                                                <Input placeholder="Min" type="number" className={`h-14 rounded-2xl border-2 ${formData.salary_min && parseFloat(formData.salary_min) > 0 ? 'border-green-200' : 'border-red-200'}`} value={formData.salary_min} onChange={(e) => handleInputChange('salary_min', e.target.value)} />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold text-gray-600 flex justify-between">
                                                    Max <span className={formData.salary_max && parseFloat(formData.salary_max) > 0 ? 'text-green-500' : 'text-red-500'}>Required</span>
                                                </label>
                                                <Input placeholder="Max" type="number" className={`h-14 rounded-2xl border-2 ${formData.salary_max && parseFloat(formData.salary_max) > 0 ? 'border-green-200' : 'border-red-200'}`} value={formData.salary_max} onChange={(e) => handleInputChange('salary_max', e.target.value)} />
                                            </div>
                                            <select className="h-14 rounded-2xl bg-white border px-4" value={formData.currency} onChange={(e) => handleInputChange('currency', e.target.value)}>
                                                <option value="INR">INR (₹)</option>
                                                <option value="USD">USD ($)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 uppercase tracking-widest flex justify-between">
                                                Application Deadline * <span className={formData.expires_at ? 'text-green-500' : 'text-red-500'}>Required</span>
                                            </label>
                                            <Input type="date" className={`h-14 rounded-2xl border-2 ${formData.expires_at ? 'border-green-200' : 'border-red-200'}`} value={formData.expires_at} onChange={(e) => handleInputChange('expires_at', e.target.value)} />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* STEP 3: REVIEW */}
                            {step === 3 && (
                                <div className="space-y-6 animate-in fade-in">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${formData.title ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                                            <CheckCircle2 size={20} /> Basics {formData.title ? 'Complete' : 'Missing'}
                                        </div>
                                        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${formData.description.replace(/<[^>]*>/g, '').length >= 100 ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                                            <CheckCircle2 size={20} /> Description {formData.description.replace(/<[^>]*>/g, '').length >= 100 ? 'Valid' : 'Too Short'}
                                        </div>
                                        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${formData.qualifications.replace(/<[^>]*>/g, '').length >= 20 ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                                            <CheckCircle2 size={20} /> Qualifications {formData.qualifications.replace(/<[^>]*>/g, '').length >= 20 ? 'Valid' : 'Missing'}
                                        </div>
                                        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${formData.salary_min && formData.salary_max && parseFloat(formData.salary_max) >= parseFloat(formData.salary_min) ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                                            <CheckCircle2 size={20} /> Salary {formData.salary_min && formData.salary_max && parseFloat(formData.salary_max) >= parseFloat(formData.salary_min) ? 'Valid' : 'Missing'}
                                        </div>
                                        <div className={`p-4 rounded-2xl border flex items-center gap-3 ${formData.expires_at ? 'bg-green-50 border-green-100 text-green-700' : 'bg-red-50 border-red-100 text-red-700'}`}>
                                            <CheckCircle2 size={20} /> Deadline {formData.expires_at ? 'Valid' : 'Missing'}
                                        </div>
                                    </div>

                                    <div className="border rounded-[2.5rem] p-8 space-y-6 bg-gray-50/50 relative overflow-hidden">
                                        <div className="absolute top-0 right-0 p-4 bg-indigo-600 text-white rounded-bl-2xl text-xs font-bold uppercase tracking-widest">Preview Mode</div>
                                        <h2 className="text-4xl font-black text-indigo-900">{formData.title || 'Untitled Job'}</h2>
                                        <div className="flex gap-4 text-gray-500 font-bold uppercase tracking-widest text-xs">
                                            <span className="capitalize">{formData.job_type.replace('-', ' ')}</span> • <span>{formData.is_remote ? 'Remote' : 'On-site'}</span> • <span>{formData.location || 'Remote'}</span>
                                        </div>
                                        <hr className="border-gray-200" />
                                        <div className="prose max-w-none text-gray-600" dangerouslySetInnerHTML={{ __html: formData.description || 'No description provided.' }} />
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* ACTIONS */}
                    <div className="flex justify-between items-center px-4">
                        <Button
                            onClick={() => step > 1 && setStep(step - 1)}
                            disabled={step === 1}
                            variant="ghost"
                            className={`rounded-2xl h-14 font-bold transition-all ${step === 1
                                ? 'text-gray-400 cursor-not-allowed'
                                : 'text-gray-700 hover:bg-gray-100'
                                }`}
                        >
                            <ArrowLeft className="mr-2" size={18} /> Previous
                        </Button>
                        <div className="flex gap-3">
                            <Button
                                onClick={handleSaveDraft}
                                disabled={isSubmitting}
                                variant="outline"
                                className="rounded-2xl h-14 px-8 border-indigo-300 text-indigo-600 font-bold hover:bg-indigo-50 transition-colors disabled:opacity-50"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="mr-2 animate-spin" size={18} />
                                        Saving...
                                    </>
                                ) : (
                                    'Save as Draft'
                                )}
                            </Button>
                            {step < 3 ? (
                                <Button
                                    onClick={() => {
                                        if (validateStep(step)) {
                                            setStep(step + 1);
                                        } else {
                                            toast.error('Please complete all required fields');
                                        }
                                    }}
                                    className="rounded-2xl h-14 px-10 bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition-colors"
                                >
                                    Next Step <ArrowRight className="ml-2" size={18} />
                                </Button>
                            ) : (
                                <Button
                                    onClick={handlePublish}
                                    disabled={isSubmitting}
                                    className="rounded-2xl h-14 px-10 bg-green-600 text-white font-bold hover:bg-green-700 transition-colors disabled:opacity-50"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 animate-spin" size={18} />
                                            Publishing...
                                        </>
                                    ) : (
                                        '🚀 Publish Now'
                                    )}
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <Card className="rounded-[2.5rem] p-8 bg-indigo-900 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute -right-10 -top-10 h-40 w-40 bg-indigo-800 rounded-full opacity-50" />
                        <h3 className="text-xl font-black mb-4 relative z-10">Post Summary</h3>
                        <div className="space-y-4 opacity-90 relative z-10">
                            <div className="flex justify-between border-b border-indigo-800 pb-2">
                                <span>Status</span>
                                <span className="font-bold text-indigo-300 italic">{draftJobId ? 'Draft Saved' : 'Drafting'}</span>
                            </div>
                            <div className="flex justify-between border-b border-indigo-800 pb-2">
                                <span>Job Type</span>
                                <span className="font-bold capitalize">{formData.job_type.replace('-', ' ')}</span>
                            </div>
                            <div className="flex justify-between border-b border-indigo-800 pb-2">
                                <span>Salary</span>
                                <span className="font-bold">{formData.salary_min ? `${formData.salary_min}-${formData.salary_max} ${formData.currency}` : 'Not set'}</span>
                            </div>
                            <div className="flex justify-between border-b border-indigo-800 pb-2">
                                <span>Work Mode</span>
                                <span className="font-bold">{formData.is_remote ? 'Remote' : 'On-site'}</span>
                            </div>
                        </div>
                        <div className="mt-8 p-4 bg-indigo-800/50 rounded-2xl flex gap-3 items-start">
                            <Info size={20} className="text-indigo-300 shrink-0 mt-1" />
                            <p className="text-xs leading-relaxed text-indigo-100">💡 Quality job posts get 3x more applicants. Add clear descriptions and skill requirements!</p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}