"use client";

import { useState } from "react";
import { Shield, Key } from "lucide-react";

export default function AccountForm() {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        setLoading(false);
        alert("Settings saved successfully (Mock)");
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-w-xl">
            {/* Security Settings */}
            <div className="bg-white p-8 rounded-[24px] shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                        <Shield size={24} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-gray-900">Security Settings</h3>
                        <p className="text-gray-500 text-sm">Manage your password and security.</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Change Password</label>
                        <div className="space-y-2">
                            <input
                                type="password"
                                placeholder="Current Password"
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00BDD5]"
                            />
                            <input
                                type="password"
                                placeholder="New Password"
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00BDD5]"
                            />
                            <input
                                type="password"
                                placeholder="Confirm New Password"
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00BDD5]"
                            />
                        </div>
                    </div>

                    <div className="flex items-center justify-between py-4 border-t border-gray-100">
                        <div>
                            <h4 className="font-medium text-gray-900">Two-Factor Authentication</h4>
                            <p className="text-xs text-gray-500">Secure your account with 2FA.</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" />
                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00BDD5]"></div>
                        </label>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#00BDD5] text-white font-bold py-3 rounded-xl hover:bg-[#00a8be] transition-colors disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Update Security Settings"}
                    </button>
                </div>
            </div>
        </form>
    );
}
