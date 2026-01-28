'use client';

import React, { useMemo } from 'react';
import { FileText, Paperclip, Calendar, DollarSign, User, Mail, Building } from 'lucide-react';

interface DealRecordDetailsProps {
    deal: any;
}

export function DealRecordDetails({ deal }: DealRecordDetailsProps) {

    // Parse description to extract unstructured fields
    const parsedFields = useMemo(() => {
        const fields: { label: string; value: string }[] = [];
        if (!deal.description) return fields;

        const lines = deal.description.split('\n');
        let currentSection = 'General';

        lines.forEach((line: string) => {
            const trimmed = line.trim();
            if (!trimmed) return;

            if (trimmed.startsWith('---') && trimmed.endsWith('---')) {
                // Section separator, ignore for now or use as delimiter if we wanted sections
                return;
            }

            // Heuristic for Label: Value
            const colonIndex = trimmed.indexOf(':');
            if (colonIndex > -1) {
                const label = trimmed.substring(0, colonIndex).trim();
                const value = trimmed.substring(colonIndex + 1).trim();
                if (label && value) {
                    fields.push({ label, value });
                }
            } else {
                // Fallback for lines without colons (unlikely given our format, but good safety)
                // Maybe append to previous value?
            }
        });

        return fields;
    }, [deal.description]);

    const attachments = (deal.attachments as any[]) || [];

    const Section = ({ title, children }: { title: string, children: React.ReactNode }) => (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden mb-6">
            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex justify-between items-center">
                <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">{title}</h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                {children}
            </div>
        </div>
    );

    const Field = ({ label, value, icon, isFullWidth = false }: { label: string, value: React.ReactNode, icon?: any, isFullWidth?: boolean }) => (
        <div className={`flex flex-col ${isFullWidth ? 'col-span-1 md:col-span-2' : 'col-span-1'}`}>
            <span className="text-xs font-semibold text-gray-500 mb-1 flex items-center gap-1">
                {icon && React.createElement(icon, { size: 12, className: "text-gray-400" })}
                {label}
            </span>
            <div className="text-sm text-gray-900 font-medium break-words">
                {value || <span className="text-gray-400 italic">--</span>}
            </div>
            <div className="h-px bg-gray-100 mt-2"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Main Content - Left Column (2/3) */}
                <div className="lg:col-span-2">

                    <Section title="Deal Information">
                        <Field label="Opportunity Name" value={deal.title} isFullWidth />
                        <Field label="Account Name" value={deal.company} icon={Building} />
                        <Field label="Amount" value={`$${deal.amount?.toLocaleString()}`} icon={DollarSign} />
                        <Field label="Close Date" value={new Date(deal.createdAt).toLocaleDateString()} icon={Calendar} />
                        <Field label="Stage" value={deal.status} />
                    </Section>

                    {parsedFields.length > 0 && (
                        <Section title="Additional Details">
                            {parsedFields.map((field, idx) => (
                                <Field key={idx} label={field.label} value={field.value} />
                            ))}
                        </Section>
                    )}

                    {/* Show raw description if needed, maybe collapsed? Or just omit if we rely on parsing */}
                    {/* 
                    <Section title="Notes">
                         <div className="col-span-2 text-sm text-gray-600 whitespace-pre-wrap">{deal.description}</div>
                    </Section> 
                    */}
                </div>

                {/* Sidebar - Right Column (1/3) */}
                <div className="space-y-6">

                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Contact Information</h3>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="flex items-start gap-3">
                                <div className="mt-1 bg-gray-100 p-2 rounded-full"><User size={16} className="text-gray-500" /></div>
                                <div>
                                    <div className="text-xs text-gray-500 font-semibold">Contact Name</div>
                                    <div className="text-sm font-medium text-gray-900">{deal.contactName}</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-3">
                                <div className="mt-1 bg-gray-100 p-2 rounded-full"><Mail size={16} className="text-gray-500" /></div>
                                <div>
                                    <div className="text-xs text-gray-500 font-semibold">Email</div>
                                    <a href={`mailto:${deal.contactEmail}`} className="text-sm font-medium text-infoblox-blue hover:underline text-wrap break-all">
                                        {deal.contactEmail}
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200 flex justify-between items-center">
                            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">Attachments ({attachments.length})</h3>
                        </div>
                        <div className="p-0">
                            {attachments.length > 0 ? (
                                <ul className="divide-y divide-gray-100">
                                    {attachments.map((file: any, index: number) => (
                                        <li key={index} className="px-6 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <FileText className="h-5 w-5 text-gray-400 flex-shrink-0" />
                                                <span className="text-sm text-gray-600 truncate max-w-[150px]">
                                                    {typeof file === 'string' ? file.split('/').pop() : 'Attachment ' + (index + 1)}
                                                </span>
                                            </div>
                                            <a
                                                href={typeof file === 'string' ? file : '#'}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-xs bg-white border border-gray-300 px-2 py-1 rounded text-gray-600 hover:text-infoblox-blue hover:border-infoblox-blue transition-colors"
                                            >
                                                View
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <div className="p-6 text-center text-gray-400 text-sm italic">
                                    No attachments uploaded.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                            <h3 className="text-sm font-bold text-gray-700 uppercase tracking-wide">System Info</h3>
                        </div>
                        <div className="p-6 space-y-3">
                            <Field label="Created By" value={deal.user?.name || deal.userId} />
                            <Field label="Created Date" value={new Date(deal.createdAt).toLocaleString()} />
                            <Field label="Last Modified" value={new Date(deal.updatedAt).toLocaleString()} />
                            <Field label="Deal ID" value={deal.id} />
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}
