"use client";
import { useState, useEffect } from "react";
import { verifyEmail } from "@/apis/auth";
import { useRouter } from "next/navigation";

export default function VerifyEmailPage() {
    const [otp, setOtp] = useState("");
    const [email, setEmail] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [isSuccess, setIsSuccess] = useState(false);

    const router = useRouter();

    // ✅ Load email from localStorage safely
    useEffect(() => {
        const storedEmail = localStorage.getItem("email");
        if (storedEmail) {
            setEmail(storedEmail);
        } else {
            setMessage("❌ Email not found. Please signup again.");
        }
    }, []);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!otp || otp.length < 4) {
            setMessage("❌ Please enter valid OTP");
            return;
        }

        if (!email) {
            setMessage("❌ Email not found. Please signup again.");
            return;
        }

        setLoading(true);
        setMessage("");

        try {
            const res = await verifyEmail({
                email,
                otp,
            });

            if (res.success) {
                setIsSuccess(true);
                setMessage("✅ Email verified! Redirecting to login...");

                // optional: remove stored email
                localStorage.removeItem("email");

                setTimeout(() => router.push("/login"), 1500);
            } else {
                setIsSuccess(false);
                setMessage(res.message || "Verification failed");
            }
        } catch (err: any) {
            setIsSuccess(false);
            setMessage(
                err?.response?.data?.message ||
                err?.response?.data?.detail ||
                err?.message ||
                "❌ Verification failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 px-4">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4 text-center">
                    Verify Your Email
                </h2>

                {email && (
                    <p className="text-sm text-gray-600 mb-4 text-center">
                        OTP sent to: <span className="font-medium">{email}</span>
                    </p>
                )}

                <form onSubmit={handleVerify}>
                    <label className="block mb-2 font-medium">
                        Enter OTP from Email
                    </label>

                    <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="w-full px-3 py-2 border rounded mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter OTP"
                        required
                    />

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-60"
                        disabled={loading}
                    >
                        {loading ? "Verifying..." : "Verify Email"}
                    </button>
                </form>

                {message && (
                    <div
                        className={`mt-4 text-center text-sm ${
                            isSuccess ? "text-green-600" : "text-red-600"
                        }`}
                    >
                        {message}
                    </div>
                )}
            </div>
        </div>
    );
}