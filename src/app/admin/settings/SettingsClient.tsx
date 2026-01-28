"use client";

import React, { useState } from 'react';
import { User, Bell, Shield, Database, Download, Globe, Save, Monitor, Lock, Mail, Server, AlertTriangle } from 'lucide-react';
import { updateProfile } from '@/app/actions/settings';
import { Button } from "@/components/ui/Button";

interface SettingsClientProps {
    user: any;
    role: string;
}

export default function SettingsClient({ user, role }: SettingsClientProps) {
    const [activeTab, setActiveTab] = useState('general');
    const [profileData, setProfileData] = useState({
        name: user.name || '',
        email: user.email || '',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setMessage({ type: '', text: '' });

        const formData = new FormData();
        formData.append("name", profileData.name);

        const res = await updateProfile(formData);

        if (res.success) {
            setMessage({ type: 'success', text: 'Profile updated successfully' });
            setTimeout(() => setMessage({ type: '', text: '' }), 3000);
        } else {
            setMessage({ type: 'error', text: res.error || 'Failed to update profile' });
        }
        setIsSaving(false);
    };

    const tabs = [
        { id: 'general', label: 'General', icon: <User size={18} />, desc: 'Profile details & personal info' },
        { id: 'notifications', label: 'Notifications', icon: <Bell size={18} />, desc: 'Manage email & push alerts' },
        { id: 'security', label: 'Security', icon: <Shield size={18} />, desc: 'Password & mfa settings' },
    ];

    if (role === 'DEV_ADMIN') {
        tabs.push({ id: 'system', label: 'System', icon: <Server size={18} />, desc: 'Database & system logs' });
    }

    if (role === 'BUSINESS_ADMIN' || role === 'DEV_ADMIN') {
        tabs.push({ id: 'regional', label: 'Regional', icon: <Globe size={18} />, desc: 'Timezone & language' });
        tabs.push({ id: 'export', label: 'Data Export', icon: <Download size={18} />, desc: 'Download system data' });
    }

    return (
        <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in duration-500">
            {/* Sidebar Navigation */}
            <div className="w-full lg:w-72 flex-shrink-0">
                <nav className="space-y-2">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-200 group text-left border ${activeTab === tab.id
                                ? 'bg-white border-[#00BDD5] shadow-md relative overflow-hidden'
                                : 'bg-white/50 border-transparent hover:bg-white hover:border-gray-200 hover:shadow-sm'
                                }`}
                        >
                            {activeTab === tab.id && (
                                <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#00BDD5]"></div>
                            )}
                            <div className={`p-2 rounded-lg transition-colors ${activeTab === tab.id
                                ? 'bg-cyan-50 text-[#00BDD5]'
                                : 'bg-gray-50 text-gray-500 group-hover:bg-gray-100 group-hover:text-gray-700'
                                }`}>
                                {tab.icon}
                            </div>
                            <div>
                                <div className={`font-semibold text-sm ${activeTab === tab.id ? 'text-[#040E15]' : 'text-gray-600'
                                    }`}>
                                    {tab.label}
                                </div>
                                <div className="text-xs text-gray-400 font-medium">
                                    {tab.desc}
                                </div>
                            </div>
                        </button>
                    ))}
                </nav>
            </div>

            {/* Content Area */}
            <div className="flex-1 min-h-[600px]">
                <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 p-8 h-full">

                    {/* General Settings */}
                    {activeTab === 'general' && (
                        <div className="max-w-2xl space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold text-[#040E15] mb-2">Profile Settings</h2>
                                <p className="text-gray-500">Manage your public profile and personal details.</p>
                            </div>

                            {message.text && (
                                <div className={`p-4 rounded-xl flex items-center gap-3 ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                                    }`}>
                                    {message.type === 'success' ? <Monitor size={18} /> : <AlertTriangle size={18} />}
                                    {message.text}
                                </div>
                            )}

                            <form onSubmit={handleProfileUpdate} className="space-y-6">
                                <div className="grid gap-6">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                        <div className="relative">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input
                                                type="text"
                                                value={profileData.name}
                                                onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#00BDD5]/20 focus:border-[#00BDD5] transition-all bg-gray-50/50 focus:bg-white"
                                            />
                                        </div>
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                        <div className="relative">
                                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                            <input
                                                type="email"
                                                value={profileData.email}
                                                disabled
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-100 text-gray-500 cursor-not-allowed"
                                            />
                                        </div>
                                        <p className="mt-2 text-xs text-gray-400">Email address is managed by identity provider.</p>
                                    </div>
                                </div>

                                <div className="pt-4 flex justify-end">
                                    <Button
                                        type="submit"
                                        isLoading={isSaving}
                                        leftIcon={<Save size={18} />}
                                        className="shadow-lg shadow-cyan-500/20"
                                    >
                                        Save Changes
                                    </Button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* Notifications */}
                    {activeTab === 'notifications' && (
                        <div className="max-w-2xl space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold text-[#040E15] mb-2">Notification Preferences</h2>
                                <p className="text-gray-500">Choose how you receive updates and alerts.</p>
                            </div>

                            <div className="space-y-4">
                                {['Security Alerts', 'System Updates', 'Weekly Reports', 'New User Signups'].map((item, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-5 rounded-xl border border-gray-100 hover:border-[#00BDD5]/50 hover:bg-cyan-50/10 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="p-2 bg-gray-100 rounded-lg text-gray-500">
                                                <Bell size={20} />
                                            </div>
                                            <div>
                                                <h3 className="font-semibold text-[#040E15]">{item}</h3>
                                                <p className="text-sm text-gray-500">Receive notifications via email</p>
                                            </div>
                                        </div>
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" className="sr-only peer" defaultChecked={idx < 2} />
                                            <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#00BDD5]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#00BDD5]"></div>
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* System (Dev Admin Only) */}
                    {activeTab === 'system' && (
                        <div className="space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold text-[#040E15] mb-2">System Administration</h2>
                                <p className="text-gray-500">Critical system functions and logs.</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-300 transition-colors">
                                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4 text-[#00BDD5]">
                                        <Database size={24} />
                                    </div>
                                    <h3 className="font-bold text-[#040E15] mb-2">Database Backup</h3>
                                    <p className="text-sm text-gray-500 mb-6">Create a full snapshot of the production database. This may take a few minutes.</p>
                                    <Button variant="outline" className="w-full">
                                        Initiate Backup
                                    </Button>
                                </div>
                                <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:border-gray-300 transition-colors">
                                    <div className="w-12 h-12 bg-white rounded-xl shadow-sm flex items-center justify-center mb-4 text-red-500">
                                        <Shield size={24} />
                                    </div>
                                    <h3 className="font-bold text-[#040E15] mb-2">Error Logs</h3>
                                    <p className="text-sm text-gray-500 mb-6">Download the full error log stream for debugging and audits.</p>
                                    <Button variant="outline" className="w-full">
                                        Download Logs (TXT)
                                    </Button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Data Export */}
                    {activeTab === 'export' && (
                        <div className="max-w-2xl space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold text-[#040E15] mb-2">Data Export</h2>
                                <p className="text-gray-500">Export system data for compliance and reporting.</p>
                            </div>

                            <div className="bg-gradient-to-br from-[#040E15] to-[#1A232E] rounded-2xl p-8 text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Database size={120} />
                                </div>
                                <div className="relative z-10">
                                    <h3 className="text-xl font-bold mb-2">Full System Export</h3>
                                    <p className="text-gray-400 mb-6 max-w-sm">Download a comprehensive archive of users, deals, and audit logs. Sensitive PII is encrypted.</p>

                                    <div className="flex gap-3">
                                        <Button
                                            className="bg-[#00D98E] text-[#040E15] hover:bg-[#00bfa5] border-transparent"
                                            leftIcon={<Download size={16} />}
                                        >
                                            Excel Format
                                        </Button>
                                        <Button
                                            className="bg-white/10 text-white hover:bg-white/20 border-transparent shadow-none hover:shadow-none backdrop-blur-sm"
                                            leftIcon={<Download size={16} />}
                                        >
                                            CSV Format
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Regional */}
                    {activeTab === 'regional' && (
                        <div className="max-w-2xl space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold text-[#040E15] mb-2">Regional Settings</h2>
                                <p className="text-gray-500">Configure localization and timezone preferences.</p>
                            </div>
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100">
                                <label className="block text-sm font-semibold text-gray-700 mb-2">System Timezone</label>
                                <select className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#00BDD5]/20 focus:border-[#00BDD5] bg-white">
                                    <option>UTC (Coordinated Universal Time)</option>
                                    <option>EST (Eastern Standard Time)</option>
                                    <option>PST (Pacific Standard Time)</option>
                                </select>
                            </div>
                        </div>
                    )}

                    {/* Security */}
                    {activeTab === 'security' && (
                        <div className="max-w-2xl space-y-8">
                            <div>
                                <h2 className="text-2xl font-bold text-[#040E15] mb-2">Security</h2>
                                <p className="text-gray-500">Protect your account and organization.</p>
                            </div>
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4">
                                <div className="p-2 bg-white rounded-lg shadow-sm text-green-600">
                                    <Lock size={20} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-[#040E15]">Two-Factor Authentication</h3>
                                    <p className="text-sm text-gray-500 mt-1">Add an extra layer of security to your account.</p>
                                </div>
                                <Button variant="outline" size="sm">
                                    Enable
                                </Button>
                            </div>
                            <div className="p-6 bg-gray-50 rounded-2xl border border-gray-100 flex items-start gap-4">
                                <div className="p-2 bg-white rounded-lg shadow-sm text-[#040E15]">
                                    <Shield size={20} />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-bold text-[#040E15]">Password Requirements</h3>
                                    <p className="text-sm text-gray-500 mt-1">Minimum 12 characters, including special symbols.</p>
                                </div>
                                <Button variant="outline" size="sm">
                                    Edit
                                </Button>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
