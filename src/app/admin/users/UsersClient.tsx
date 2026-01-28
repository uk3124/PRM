"use client";

import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { DataTable } from "@/components/ui/DataTable";
import { Modal } from "@/components/ui/Modal";
import { Plus, LogIn, Trash2, Settings } from "lucide-react";
import { createUser, deleteUser } from "@/app/actions/users";
import { startImpersonation } from "@/app/actions/impersonate";

interface UsersClientProps {
    initialUsers: any[];
    session: any;
}

export default function UsersClient({ initialUsers, session }: UsersClientProps) {
    const [users, setUsers] = useState<any[]>(initialUsers);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [error, setError] = useState("");

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "PARTNER_USER",
    });

    const handleCreateUser = async () => {
        const form = new FormData();
        form.append("name", formData.name);
        form.append("email", formData.email);
        form.append("password", formData.password);
        form.append("role", formData.role);

        const res = await createUser(form);
        if (res.success) {
            setIsModalOpen(false);
            setFormData({ name: "", email: "", password: "", role: "PARTNER_USER" });
            window.location.reload();
        } else {
            setError(res.error || "Something went wrong");
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this user?")) return;

        const res = await deleteUser(id);
        if (res.success) {
            window.location.reload();
        } else {
            alert("Failed to delete user");
        }
    };

    // Permissions Modal State
    const [isPermissionsModalOpen, setIsPermissionsModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

    // Permissions Config
    const availablePermissions = [
        { id: 'access:dashboard', label: 'Dashboard' },
        { id: 'access:users', label: 'User Management' },
        { id: 'access:forms', label: 'Forms' },
        { id: 'access:content', label: 'Content Management' },
        { id: 'access:reports', label: 'Reports' },
        { id: 'access:dashboards', label: 'Dashboards' },
        { id: 'access:audit', label: 'Audit Trail' },
        { id: 'access:settings', label: 'Settings' },
    ];

    const handlePermissionsClick = (user: any) => {
        setSelectedUser(user);
        setSelectedPermissions(user.permissions ? user.permissions.split(',') : []);
        setIsPermissionsModalOpen(true);
    };

    const togglePermission = (permissionId: string) => {
        if (selectedPermissions.includes(permissionId)) {
            setSelectedPermissions(selectedPermissions.filter(p => p !== permissionId));
        } else {
            setSelectedPermissions([...selectedPermissions, permissionId]);
        }
    };

    const savePermissions = async () => {
        if (!selectedUser) return;
        const permissionsString = selectedPermissions.join(',');

        // Optimistic update
        const updatedUsers = users.map(u => u.id === selectedUser.id ? { ...u, permissions: permissionsString } : u);
        setUsers(updatedUsers);
        setIsPermissionsModalOpen(false);

        // Server action
        // Import dynamically or assume it's available (need to update imports)
        // For now, let's assume `updateUserPermissions` is imported
        const { updateUserPermissions } = await import("@/app/actions/users");
        await updateUserPermissions(selectedUser.id, permissionsString);
        window.location.reload();
    };

    const columns = [
        { header: "Name", accessorKey: "name" },
        { header: "Email", accessorKey: "email" },
        {
            header: "Role",
            accessorKey: "role",
            cell: (item: any) => (
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${item.role === 'DEV_ADMIN' || item.role === 'BUSINESS_ADMIN'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-green-100 text-green-800'
                    }`}>
                    {item.role.replace('_', ' ')}
                </span>
            )
        },
        // ... (existing columns)
        {
            header: "Actions",
            accessorKey: "id",
            cell: (item: any) => (
                <div className="flex items-center gap-3">
                    {item.role === 'BUSINESS_ADMIN' && session.user.role === 'DEV_ADMIN' && (
                        <button
                            onClick={() => handlePermissionsClick(item)}
                            className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center"
                            title="Manage Permissions"
                        >
                            <Settings className="w-4 h-4" />
                        </button>
                    )}
                    {item.role === 'PARTNER_USER' && (
                        <button
                            onClick={async () => {
                                await startImpersonation(item.id);
                            }}
                            className="text-infoblox-teal hover:text-teal-700 font-medium text-sm flex items-center"
                            title="Impersonate User"
                        >
                            <LogIn className="w-4 h-4" />
                        </button>
                    )}
                    <button
                        onClick={() => handleDelete(item.id)}
                        className="text-red-500 hover:text-red-700 font-medium text-sm flex items-center"
                        title="Delete User"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            )
        }
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">User Management</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage portal access and roles.</p>
                </div>
            </div>

            <DataTable
                data={users}
                columns={columns}
                actionButton={
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="button-pill-secondary flex items-center gap-2"
                    >
                        <Plus className="h-4 w-4" />
                        ADD USER
                    </button>
                }
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Add New User"
            >
                {/* ... existing modal ... */}
                {error && (
                    <div className="mb-4 bg-red-50 text-red-700 p-3 rounded-md text-sm">
                        {error}
                    </div>
                )}
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
                        <input
                            type="text"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm dark:bg-gray-800 dark:border-gray-700"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                        <input
                            type="email"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm dark:bg-gray-800 dark:border-gray-700"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Password</label>
                        <input
                            type="password"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm dark:bg-gray-800 dark:border-gray-700"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                        <select
                            className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-infoblox-teal focus:border-infoblox-teal sm:text-sm rounded-md dark:bg-gray-800 dark:border-gray-700"
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        >
                            <option value="PARTNER_USER">Partner User</option>
                            <option value="BUSINESS_ADMIN">Business Admin</option>
                            <option value="DEV_ADMIN">Dev Admin</option>
                        </select>
                    </div>
                    <div className="mt-5 sm:mt-6">
                        <button
                            type="button"
                            onClick={handleCreateUser}
                            className="inline-flex justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-[#00BDD5] text-base font-medium text-white hover:bg-[#00a8be] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00BDD5] sm:text-sm"
                        >
                            Create User
                        </button>
                    </div>
                </div>
            </Modal>

            {/* Permissions Modal */}
            <Modal
                isOpen={isPermissionsModalOpen}
                onClose={() => setIsPermissionsModalOpen(false)}
                title={`Manage Permissions: ${selectedUser?.name}`}
            >
                <div className="space-y-4">
                    <p className="text-sm text-gray-500">Select the modules this Business Admin can access.</p>
                    <div className="grid grid-cols-1 gap-2">
                        {availablePermissions.map((perm) => (
                            <label key={perm.id} className="flex items-center space-x-3 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedPermissions.includes(perm.id)}
                                    onChange={() => togglePermission(perm.id)}
                                    className="h-4 w-4 text-infoblox-teal focus:ring-infoblox-teal border-gray-300 rounded"
                                />
                                <span className="text-sm text-gray-900 dark:text-gray-100 font-medium">{perm.label}</span>
                            </label>
                        ))}
                    </div>
                    <div className="mt-5 sm:mt-6 flex justify-end gap-2">
                        <button
                            type="button"
                            onClick={() => setIsPermissionsModalOpen(false)}
                            className="inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={savePermissions}
                            className="inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-infoblox-teal text-base font-medium text-white hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-infoblox-teal sm:text-sm"
                        >
                            Save Permissions
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}
