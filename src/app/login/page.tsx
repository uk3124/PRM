"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Image from "next/image";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            if (res?.error) {
                setError("Invalid credentials");
                setLoading(false);
            } else {
                router.push("/admin/dashboard"); // Or check role and redirect
                router.refresh();
            }
        } catch (err) {
            setError("Something went wrong");
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-surface">
            <div className="w-full max-w-md bg-white dark:bg-surface-header rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.08)] p-12 border-0">
                <div className="text-center mb-10">
                    <h1 className="text-3xl font-bold text-infoblox-navy dark:text-white tracking-tight">Welcome Back</h1>
                    <p className="text-gray-500 mt-2">Sign in to the Partner Portal</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                        <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg dark:bg-red-900/20 dark:text-red-400">
                            {error}
                        </div>
                    )}

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="email">
                            Email Address
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-5 py-3.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00BDD5] focus:border-[#00BDD5] outline-none transition-all shadow-sm focus:shadow-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            placeholder="admin@infoblox.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1" htmlFor="password">
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-5 py-3.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-[#00BDD5] focus:border-[#00BDD5] outline-none transition-all shadow-sm focus:shadow-md dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="button-pill-primary w-full"
                    >
                        {loading ? "SIGNING IN..." : "SIGN IN"}
                    </button>

                    <div className="relative my-6">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                        </div>
                        <div className="relative flex justify-center text-sm">
                            <span className="px-2 bg-white dark:bg-surface-header text-gray-500">Or continue with</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => signIn("okta")}
                        className="button-pill-outline w-full bg-white hover:bg-[#00BDD5] border-2 border-[#00BDD5] text-[#00BDD5] hover:text-[#040E15]"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                        </svg>
                        SIGN IN WITH OKTA SSO
                    </button>
                </form>
            </div>
        </div>
    );
}
