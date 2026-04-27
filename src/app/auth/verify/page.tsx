"use client";
import { useState, useEffect } from "react";
import { verifyEmail } from "@/apis/auth";
import { useRouter } from "next/navigation";

export default function VerifyEmailPage() {
    const [otp, setOtp] = useState("");
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const router = useRouter();

    // On mount, get email from localStorage (set during signup/login)
    useEffect(() => {
        const storedEmail = localStorage.getItem("email") || "";
        setEmail(storedEmail);
    }, []);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        try {
            const res = await verifyEmail({ email, otp });
            console.log("OTP verify response:", res);
            if (res?.success) {
                setMessage("✅ Email verified! You can now login.");
                setTimeout(() => router.push("/login"), 1500);
            } else {
                setMessage(res?.message || "Verification failed.");
            }
        } catch (err: any) {
            setMessage(
                err?.response?.data?.message || err?.message || "Verification failed."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
            <div className="bg-white p-8 rounded shadow-md w-full max-w-md">
                <h2 className="text-2xl font-bold mb-4 text-center">Verify Your Email</h2>
                <form onSubmit={handleVerify}>
                    <label className="block mb-2 font-medium">Enter Email</label>
                    <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full px-3 py-2 border rounded mb-4"
                        placeholder="Enter Email"
                        required
                    />
                    <label className="block mb-2 font-medium">Enter OTP from Email</label>
                    <input
                        type="text"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        className="w-full px-3 py-2 border rounded mb-4"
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
                    <div className="mt-4 text-center text-sm text-red-600">{message}</div>
                )}
            </div>
        </div>
    );
}
