"use client";

import { useState } from "react";
import { updateProfile } from "@/app/actions/settings";
import { User } from "lucide-react";

interface ProfileFormProps {
    user: any;
}

export default function ProfileForm({ user }: ProfileFormProps) {
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (formData: FormData) => {
        setLoading(true);
        const res = await updateProfile(formData);
        setLoading(false);
        if (res.success) {
            alert("Profile updated successfully!");
        } else {
            alert(res.error || "Failed to update profile");
        }
    };

    return (
        <form action={handleSubmit} className="space-y-6 max-w-xl">
            <div className="bg-white p-8 rounded-[24px] shadow-sm border border-gray-100">
                <div className="flex items-center gap-4 mb-8">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#00BDD5] to-[#00D98E] flex items-center justify-center text-white text-2xl font-bold">
                        {user.name?.charAt(0) || "U"}
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-gray-900">Personal Information</h3>
                        <p className="text-gray-500 text-sm">Update your personal details.</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                        <input
                            type="text"
                            name="name"
                            defaultValue={user.name || ""}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#00BDD5]"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                        <input
                            type="email"
                            defaultValue={user.email || ""}
                            disabled
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed"
                        />
                        <p className="text-xs text-gray-400 mt-1">Email address cannot be changed directly.</p>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#00BDD5] text-white font-bold py-3 rounded-xl hover:bg-[#00a8be] transition-colors disabled:opacity-50 mt-4"
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>
                </div>
            </div>
        </form>
    );
}
