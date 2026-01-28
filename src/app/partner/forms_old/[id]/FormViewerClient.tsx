'use client';

import React, { useState } from 'react';
import { submitForm } from '@/app/actions/form';
import { uploadFile } from '@/app/actions/upload';
import { FormSchema, FormField } from '@/lib/form-engine/types';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface FormViewerClientProps {
    form: any;
    userId: string;
    isAdmin?: boolean;
}

export default function FormViewerClient({ form, userId, isAdmin }: FormViewerClientProps) {
    const [formData, setFormData] = useState<any>({});
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    // Initialize schema with safety check
    const schema: FormSchema = Array.isArray(form.schema) ? form.schema : [];

    // Helper to check visibility (Supports both legacy 'condition' and new 'rules')
    const isFieldVisible = (field: FormField) => {
        // 1. Check legacy single condition
        if (field.condition) {
            const { fieldId, operator, value } = field.condition;
            const sourceValue = formData[fieldId];
            if (operator === 'equals' && sourceValue !== value) return false;
            if (operator === 'notEquals' && sourceValue === value) return false;
        }

        // 2. Check new 'rules' array (Implicit AND for now, or we can assume AND)
        // Let's implement AND logic: ALL rules must pass.
        if (field.rules && field.rules.length > 0) {
            for (const rule of field.rules) {
                const sourceValue = formData[rule.fieldId];
                if (rule.operator === 'equals' && sourceValue != rule.value) return false; // weak equality for "1" vs 1
                if (rule.operator === 'notEquals' && sourceValue == rule.value) return false;
                if (rule.operator === 'contains' && !String(sourceValue).includes(String(rule.value))) return false;
                // Add more operators as needed
            }
        }

        return true;
    };

    // Helper to filter options for dependent selects
    const getVisibleOptions = (field: FormField) => {
        if (!field.options) return [];
        if (!field.parentFieldId) return field.options;

        const parentVal = formData[field.parentFieldId];
        // If parent has value, filter. If logic is "Show option if parent = X", then we keep options where parentValue matches OR parentValue is undefined (default options?)
        // Let's assume strict dependency: if parentFieldId is set, option MUST match parentValue. 
        // If option.parentValue is undefined, maybe it shows always? Let's say options without parentValue are "common" or "default".
        return field.options.filter(opt => !opt.parentValue || opt.parentValue === parentVal);
    };

    const handleInputChange = (id: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [id]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            // Filter out hidden fields from submission
            const visibleData = { ...formData };
            schema.forEach(field => {
                if (!isFieldVisible(field)) {
                    delete visibleData[field.id];
                }
            });

            const result = await submitForm(form.id, visibleData, userId);
            if (result.success) {
                setSuccess(true);
            } else {
                alert('Failed to submit form');
            }
        } catch (error) {
            console.error(error);
            alert('An error occurred');
        } finally {
            setSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-lg p-12 text-center border-t-8 border-[#00BDD5]">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h2 className="text-3xl font-bold text-[#040E15] mb-2">Submission Received!</h2>
                <p className="text-gray-600 mb-8">Thank you for submitting the form. We will review your information shortly.</p>
                <button
                    onClick={() => window.location.reload()}
                    className="text-[#00BDD5] hover:underline font-semibold"
                >
                    Submit another response
                </button>
            </div>
        );
    }

    // Dual List Component
    const DualList = ({ field, value = [], onChange }: { field: FormField, value: string[], onChange: (val: string[]) => void }) => {
        const visibleOptions = getVisibleOptions(field);
        const availableOptions = visibleOptions.filter(opt => !value.includes(opt.value));
        const selectedOptions = visibleOptions.filter(opt => value.includes(opt.value));

        const [selectedAvailable, setSelectedAvailable] = useState<string[]>([]);
        const [selectedSelected, setSelectedSelected] = useState<string[]>([]);

        const moveToSelected = () => {
            onChange([...value, ...selectedAvailable]);
            setSelectedAvailable([]);
        };

        const moveToAvailable = () => {
            onChange(value.filter(v => !selectedSelected.includes(v)));
            setSelectedSelected([]);
        };

        return (
            <div className="flex gap-4 items-center">
                <div className="flex-1">
                    <div className="text-xs font-semibold text-gray-500 mb-1">Available</div>
                    <select
                        multiple
                        className="w-full h-40 border border-gray-300 rounded-lg p-2 text-sm focus:border-[#00BDD5] outline-none"
                        value={selectedAvailable}
                        onChange={(e) => setSelectedAvailable(Array.from(e.target.selectedOptions, (opt: HTMLOptionElement) => opt.value))}
                    >
                        {availableOptions.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>
                <div className="flex flex-col gap-2">
                    <button type="button" onClick={moveToSelected} disabled={selectedAvailable.length === 0} className="p-2 bg-gray-100 hover:bg-[#00BDD5] hover:text-white rounded disabled:opacity-50 transition-colors">
                        <ChevronRight size={20} />
                    </button>
                    <button type="button" onClick={moveToAvailable} disabled={selectedSelected.length === 0} className="p-2 bg-gray-100 hover:bg-[#00BDD5] hover:text-white rounded disabled:opacity-50 transition-colors">
                        <ChevronLeft size={20} />
                    </button>
                </div>
                <div className="flex-1">
                    <div className="text-xs font-semibold text-gray-500 mb-1">Selected</div>
                    <select
                        multiple
                        className="w-full h-40 border border-gray-300 rounded-lg p-2 text-sm focus:border-[#00BDD5] outline-none"
                        value={selectedSelected}
                        onChange={(e) => setSelectedSelected(Array.from(e.target.selectedOptions, (opt: HTMLOptionElement) => opt.value))}
                    >
                        {selectedOptions.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-[#040E15] px-8 py-6 border-b border-gray-100">
                <h1 className="text-2xl font-bold text-white mb-2">{form.title}</h1>
                <p className="text-gray-400 text-sm">{form.description}</p>
                {form.partnerType && (
                    <span className="inline-block mt-2 px-2 py-0.5 rounded bg-[#00BDD5]/20 text-[#00BDD5] text-[10px] font-bold uppercase tracking-wider">
                        {form.partnerType} Only
                    </span>
                )}
            </div>
            {isAdmin && (
                <div className="bg-yellow-50 px-8 py-3 border-b border-yellow-100 flex items-center justify-between">
                    <span className="text-xs font-semibold text-yellow-800 flex items-center gap-2">
                        <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
                        Admin View Mode
                    </span>
                    <a
                        href={`/admin/forms/builder?id=${form.id}`}
                        className="text-xs font-bold text-yellow-700 bg-yellow-100 px-3 py-1.5 rounded hover:bg-yellow-200 transition-colors flex items-center gap-1"
                    >
                        Edit Configuration
                    </a>
                </div>
            )}

            <form onSubmit={handleSubmit} className="p-8">
                <div className="flex flex-wrap -mx-2 items-start">
                    {schema.map((field) => {
                        if (!isFieldVisible(field)) return null;

                        // Width handling
                        const widthClass = field.style?.width === 'half' ? 'w-full md:w-1/2' :
                            field.style?.width === '1/3' ? 'w-full md:w-1/3' :
                                field.style?.width === '2/3' ? 'w-full md:w-2/3' : 'w-full';

                        // Render Component Strategy
                        const renderComponent = () => {
                            switch (field.type) {
                                case 'section':
                                    return <h3 className="text-lg font-bold text-[#040E15] mt-6 mb-2 pb-2 border-b border-gray-200">{field.label}</h3>;
                                case 'divider':
                                    return <hr className="my-6 border-gray-200" />;
                                case 'alert':
                                    return <div className="bg-blue-50 border-l-4 border-[#00BDD5] p-4 text-sm text-blue-800 my-2">{field.content || field.label}</div>;
                                case 'typography':
                                    return <div className="prose text-sm text-gray-600 my-2">{field.content || field.label}</div>;
                                case 'switch':
                                    return (
                                        <label className="flex items-center cursor-pointer mt-2">
                                            <div className="relative">
                                                <input type="checkbox" className="sr-only" checked={!!formData[field.id]} onChange={(e) => handleInputChange(field.id, e.target.checked)} />
                                                <div className={`block w-10 h-6 rounded-full transition-colors ${formData[field.id] ? 'bg-[#00BDD5]' : 'bg-gray-300'}`}></div>
                                                <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${formData[field.id] ? 'translate-x-4' : ''}`}></div>
                                            </div>
                                            <span className="ml-3 text-sm font-medium text-gray-700">{field.label}</span>
                                        </label>
                                    );
                                case 'checkbox':
                                    return (
                                        <label className="flex items-center space-x-3 cursor-pointer group mt-2">
                                            <input
                                                type="checkbox"
                                                required={field.required}
                                                onChange={(e) => handleInputChange(field.id, e.target.checked)}
                                                checked={!!formData[field.id]}
                                                className="w-4 h-4 text-[#00BDD5] border-gray-300 rounded focus:ring-[#00BDD5]"
                                            />
                                            <span className="text-sm text-gray-700 group-hover:text-[#00BDD5] transition-colors">{field.label}</span>
                                        </label>
                                    )
                                case 'textarea':
                                    return (
                                        <textarea
                                            required={field.required}
                                            placeholder={field.placeholder}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#00BDD5] focus:ring-1 focus:ring-[#00BDD5] outline-none transition-all resize-y min-h-[100px]"
                                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                                            value={formData[field.id] || ''}
                                        />
                                    );
                                case 'select':
                                    const visibleOptions = getVisibleOptions(field);
                                    return (
                                        <div className="relative">
                                            <select
                                                required={field.required}
                                                className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#00BDD5] focus:ring-1 focus:ring-[#00BDD5] outline-none transition-all appearance-none bg-white"
                                                onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                value={formData[field.id] || ''}
                                                disabled={!!(field.parentFieldId && !formData[field.parentFieldId])}
                                            >
                                                <option value="">Select...</option>
                                                {visibleOptions?.map((opt: any) => (
                                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
                                            </div>
                                        </div>
                                    );
                                case 'radio':
                                    const radioOpts = getVisibleOptions(field);
                                    return (
                                        <div className="space-y-2 mt-2">
                                            {radioOpts?.map((opt: any) => (
                                                <label key={opt.value} className="flex items-center space-x-3 cursor-pointer group">
                                                    <input
                                                        type="radio"
                                                        name={field.id}
                                                        value={opt.value}
                                                        required={field.required}
                                                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                                                        checked={formData[field.id] === opt.value}
                                                        className="w-4 h-4 text-[#00BDD5] border-gray-300 focus:ring-[#00BDD5]"
                                                    />
                                                    <span className="text-sm text-gray-700 group-hover:text-[#00BDD5] transition-colors">{opt.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    );
                                case 'duallist':
                                    return <DualList field={{ ...field, options: getVisibleOptions(field) }} value={formData[field.id] || []} onChange={(val) => handleInputChange(field.id, val)} />;
                                case 'file':
                                    return (
                                        <div className="space-y-2">
                                            <input
                                                type="file"
                                                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-[#F0FAFC] file:text-[#00BDD5] hover:file:bg-[#00BDD5]/10"
                                                onChange={async (e) => {
                                                    const file = e.target.files?.[0];
                                                    if (file) {
                                                        try {
                                                            const formData = new FormData();
                                                            formData.append('file', file);
                                                            const res = await uploadFile(formData);
                                                            if (res.success) {
                                                                handleInputChange(field.id, res.url);
                                                                // Optional: Show success state
                                                            } else {
                                                                alert('Upload failed: ' + res.error);
                                                            }
                                                        } catch (err) {
                                                            console.error(err);
                                                            alert('Upload failed');
                                                        }
                                                    }
                                                }}
                                            />
                                            {formData[field.id] && (
                                                <div className="text-xs text-green-600 flex items-center gap-1">
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                                    File uploaded successfully
                                                </div>
                                            )}
                                        </div>
                                    );
                                default:
                                    return (
                                        <input
                                            type={field.type}
                                            required={field.required}
                                            placeholder={field.placeholder}
                                            className="w-full border border-gray-300 rounded-lg px-4 py-3 text-sm focus:border-[#00BDD5] focus:ring-1 focus:ring-[#00BDD5] outline-none transition-all"
                                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                                            value={formData[field.id] || ''}
                                        />
                                    );
                            }
                        };

                        return (
                            <div key={field.id} className={`px-2 mb-6 animate-fadeIn ${widthClass}`}>
                                {!['section', 'divider', 'alert', 'switch', 'checkbox', 'typography'].includes(field.type) && (
                                    <label className="block text-sm font-semibold text-[#040E15] mb-2">
                                        {field.label}
                                        {field.required && <span className="text-red-500 ml-1">*</span>}
                                    </label>
                                )}
                                {renderComponent()}
                                {field.helperText && <p className="text-xs text-gray-500 mt-1">{field.helperText}</p>}
                            </div>
                        );
                    })}
                </div>

                <div className="pt-6 border-t border-gray-100 mt-4">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-gradient-to-r from-[#00BDD5] to-[#245D8C] text-white font-bold h-12 rounded-lg hover:shadow-lg hover:shadow-cyan-500/30 transition-all flex items-center justify-center space-x-2"
                    >
                        {submitting ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                <span>Submitting...</span>
                            </>
                        ) : (
                            <span>Submit Form</span>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
