'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { loginUser } from '@/apis/auth'

export default function LoginPage() {
    const router = useRouter()
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [rememberMe, setRememberMe] = useState(false)
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    const [requireVerification, setRequireVerification] = useState(false);
    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            if (!email.trim() || !password.trim()) {
                setError('Please fill in all fields');
                setIsLoading(false);
                return;
            }

            const response = await loginUser(email.trim(), password);

            const accessToken = response.data?.access || response.data?.access_token;
            const refreshToken = response.data?.refresh || response.data?.refresh_token;

            // ❌ No token → error handle
            if (!accessToken) {
                const msg = response?.message || 'Login failed';

                // 🔥 HANDLE NOT VERIFIED HERE ALSO
                if (msg.toLowerCase().includes("not verified")) {
                    localStorage.setItem("email", email);
                    toast.error("Email not verified. Redirecting...");
                    router.push("/verify");
                    setIsLoading(false);
                    return;
                }

                setError(msg);
                toast.error(msg);
                setIsLoading(false);
                return;
            }

            // ✅ Save tokens
            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', refreshToken || '');

            const expiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toUTCString();

            document.cookie = `accessToken=${accessToken}; expires=${expiry}; path=/`;
            document.cookie = `refreshToken=${refreshToken || ''}; expires=${expiry}; path=/`;

            // ✅ Save user
            if (response.data?.user) {
                localStorage.setItem('user', JSON.stringify(response.data.user));
            }

            toast.success('Login successful!');

            const userRole = response.data?.user?.role;

            const roleRoutes: Record<string, string> = {
                ADMIN: '/admin/dashboard',
                COMPANY_ADMIN: '/employer/dashboard',
                RECRUITER: '/recruiter/dashboard',
                CANDIDATE: '/candidate/dashboard',
            };

            router.push(roleRoutes[userRole] || '/');

        } catch (err: any) {
            let msg =
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                err?.message ||
                "Login failed";

            // 🔥 HANDLE NOT VERIFIED (IMPORTANT)
            if (msg.toLowerCase().includes("not verified")) {
                localStorage.setItem("email", email.trim());
                toast.error("Email not verified. Redirecting...");
                router.push("/verify");
                setIsLoading(false);
                return;
            }

            setError(msg);
            toast.error(msg);
            if (err?.response?.data?.require_verification) {
                setRequireVerification(true);
                // Redirect to OTP verify page after short delay
                setTimeout(() => {
                    router.push('/auth/verify');
                }, 1000);
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Resend OTP handler
    const handleResendOtp = async () => {
        // Optionally call resend OTP API here if available
        // await resendOtpApi({ email });
        router.push('/auth/verify');
    };

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center">
                <div className="flex justify-center mb-4">
                    <img src="/images/login.png" alt="ByteBuzz" className="w-[120px] h-auto object-contain"/>
                </div>
                <div className="text-3xl font-bold text-indigo-600 mb-2">ByteBuzz</div>
                <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
                <p className="text-gray-600 text-sm">Sign in to your employer account</p>
            </div>

            <Card className="p-8 border border-gray-200 shadow-lg bg-white">
                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-700">{error}</p>
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Email Address</label>
                        <Input
                            type="email"
                            placeholder="you@company.com"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                setError(null);
                            }}
                            required
                            disabled={isLoading}
                            className="h-11 rounded-lg"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-900 mb-2">Password</label>
                        <div className="relative">
                            <Input
                                type={showPassword ? 'text' : 'password'}
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    setError(null);
                                }}
                                required
                                disabled={isLoading}
                                className="h-11 rounded-lg"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 transition-colors disabled:opacity-50"
                                disabled={isLoading}
                            >
                                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                disabled={isLoading}
                                className="w-4 h-4 rounded border-gray-300 accent-indigo-600 cursor-pointer"
                            />
                            <span className="text-sm text-gray-600">Remember me</span>
                        </label>
                        <Link href="/forgot-password" className="text-sm font-medium text-indigo-600 hover:text-indigo-700 hover:underline transition-colors">
                            Forgot password?
                        </Link>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold h-12 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                                Signing in...
                            </>
                        ) : (
                            'Sign In'
                        )}
                    </Button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-600">
                    Don't have an account?
                    <Link href="/register" className="text-indigo-600 hover:text-indigo-700 font-semibold ml-1 hover:underline transition-colors">
                        Create one
                    </Link>
                </div>
                {requireVerification && (
                    <button
                        className="mt-2 px-4 py-2 bg-blue-500 text-white rounded"
                        onClick={handleResendOtp}
                    >
                        Resend OTP
                    </button>
                )}
            </Card>
        </div>
    );
}