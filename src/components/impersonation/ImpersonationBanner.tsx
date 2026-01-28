"use client";

import { Shield, X, AlertTriangle } from "lucide-react";
import { stopImpersonation } from "@/app/actions/impersonate";
import { useState } from "react";

interface ImpersonationBannerProps {
    partnerName: string;
    partnerEmail: string;
    adminName: string;
}

export default function ImpersonationBanner({
    partnerName,
    partnerEmail,
    adminName,
}: ImpersonationBannerProps) {
    const [isExiting, setIsExiting] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    const handleExitClick = () => {
        setShowConfirmModal(true);
    };

    const handleConfirmExit = async () => {
        setShowConfirmModal(false);
        setIsExiting(true);
        try {
            await stopImpersonation();
            // Force a hard refresh to ensure session state is updated
            window.location.href = "/admin/dashboard";
        } catch (error) {
            console.error("Failed to stop impersonation:", error);
            setIsExiting(false);
        }
    };

    const handleCancelExit = () => {
        setShowConfirmModal(false);
    };

    return (
        <>
            {/* Infoblox Branded Impersonation Banner */}
            <div className="bg-gradient-to-r from-[#040E15] to-[#1A2332] text-white shadow-lg border-b-4 border-transparent relative" style={{ borderImage: "linear-gradient(90deg, #FFE000 0%, #00D98E 50%, #00BDD5 100%) 1" }}>
                <div className="absolute inset-0 bg-[#00BDD5]/5"></div>
                <div className="container mx-auto px-4 py-3">
                    <div className="flex items-center justify-between gap-4">
                        {/* Left Section: Icon + Info */}
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="flex-shrink-0">
                                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                                    <Shield className="w-5 h-5 text-white" />
                                </div>
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-baseline gap-2 flex-wrap">
                                    <span className="font-bold text-sm uppercase tracking-wider">
                                        Impersonation Mode
                                    </span>
                                    <span className="hidden sm:inline text-xs opacity-90 font-medium">
                                        ({adminName})
                                    </span>
                                </div>
                                <div className="text-sm opacity-95 truncate font-medium">
                                    Viewing as{" "}
                                    <span className="font-bold">{partnerName}</span>
                                    <span className="hidden sm:inline text-xs opacity-75 ml-2">
                                        ({partnerEmail})
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Right Section: Exit Button */}
                        <div className="flex-shrink-0">
                            <button
                                onClick={handleExitClick}
                                disabled={isExiting}
                                className="flex items-center gap-2 px-6 py-2.5 bg-transparent border-2 border-[#00BDD5] text-[#00BDD5] hover:bg-[#00BDD5] hover:text-[#040E15] disabled:opacity-50 rounded-full font-bold text-xs uppercase tracking-wider transition-all duration-300 transform hover:-translate-y-0.5"
                            >
                                <X className="w-4 h-4" />
                                <span>{isExiting ? "Exiting..." : "Exit Mode"}</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Confirmation Modal */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
                        <div className="bg-gradient-to-r from-[#FFE000] to-[#00D98E] p-1">
                            <div className="bg-white p-6">
                                <div className="flex items-center gap-3 mb-4">
                                    <div className="w-12 h-12 bg-gradient-to-br from-[#FFE000] to-[#00D98E] rounded-full flex items-center justify-center">
                                        <AlertTriangle className="w-6 h-6 text-[#0B121A]" />
                                    </div>
                                    <h3 className="text-xl font-bold text-[#0B121A]">
                                        Exit Impersonation?
                                    </h3>
                                </div>
                                <p className="text-gray-600 mb-6">
                                    Are you sure you want to exit impersonation mode and return to your admin account?
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleCancelExit}
                                        className="flex-1 px-4 py-2.5 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-full font-semibold text-sm transition-all"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleConfirmExit}
                                        className="flex-1 px-4 py-2.5 bg-[#00BDD5] text-[#040E15] hover:bg-[#00D4ED] rounded-full font-bold text-sm transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                                    >
                                        Exit Session
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
