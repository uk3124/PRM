"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { useState, useRef } from 'react';
import { submitForm } from '@/app/actions/form';
import { FormField } from '@/lib/form-engine/types';
import { Loader2, Send, CheckCircle, AlertCircle, FileText, ChevronLeft, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

interface FormViewerClientProps {
    form: {
        id: string;
        title: string;
        description: string | null;
        schema: any; // Type as FormSchema if available
        status: string;
        updatedAt: Date;
    };
    userId: string;
    isAdmin?: boolean;
}

export default function FormViewerClient({ form, userId, isAdmin }: FormViewerClientProps) {
    const router = useRouter();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const formRef = useRef<HTMLFormElement>(null);
    const [formData, setFormData] = useState<Record<string, any>>({});

    const handleInputChange = (id: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [id]: value }));
    };

    // Reconstruct fields from schema
    const fields: FormField[] = (form.schema as any)?.fields || [];

    const titleEditor = useEditor({
        extensions: [StarterKit],
        content: `<h1>${form.title}</h1>`,
        editable: false,
        immediatelyRender: false,
        editorProps: {
            attributes: {
                class: 'prose prose-lg max-w-none focus:outline-none'
            }
        }
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            // Use controlled state for submission
            const result = await submitForm(form.id, formData, userId);

            if (result.success) {
                setSubmitSuccess(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
                // Redirect back to deals or dashboard after 2 seconds
                setTimeout(() => {
                    router.back();
                }, 2000);
            } else {
                setError(result.error || "Failed to submit form");
            }

        } catch (err) {
            setError("An unexpected error occurred");
            console.error(err);
        } finally {
            setIsSubmitting(false);
        }
    };

    if (submitSuccess) {
        return (
            <div className="max-w-2xl mx-auto py-12 px-4">
                <div className="bg-white rounded-2xl shadow-xl p-8 text-center animate-in zoom-in-95 duration-300">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Submission Received!</h2>
                    <p className="text-lg text-gray-600 mb-8">
                        Thank you for submitting <strong>{form.title}</strong>. Your response has been recorded securely.
                    </p>
                    <button
                        onClick={() => router.back()}
                        className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-[#00A4D9] hover:bg-[#008ab8] transition-all shadow-lg hover:shadow-xl"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    function renderFieldInput(field: FormField) {
        const baseClasses = "block w-full px-4 py-3 rounded-xl border-gray-200 bg-gray-50 focus:bg-white focus:border-[#00A4D9] focus:ring-[#00A4D9] focus:ring-opacity-20 transition-all duration-200 ease-in-out font-medium text-gray-900 placeholder:text-gray-400";

        switch (field.type) {
            case 'text':
            case 'email':
            case 'number':
                return (
                    <input
                        type={field.type}
                        name={field.label}
                        required={field.required}
                        className={baseClasses}
                        placeholder={field.placeholder}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        value={formData[field.id] || ''}
                    />
                );
            case 'textarea':
                return (
                    <textarea
                        name={field.label}
                        required={field.required}
                        className={`${baseClasses} min-h-[120px] resize-y`}
                        placeholder={field.placeholder}
                        onChange={(e) => handleInputChange(field.id, e.target.value)}
                        value={formData[field.id] || ''}
                    />
                );
            case 'select':
                return (
                    <div className="relative">
                        <select
                            name={field.label}
                            required={field.required}
                            className={`${baseClasses} appearance-none cursor-pointer`}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            value={formData[field.id] || ''}
                        >
                            <option value="">Select an option...</option>
                            {field.options?.map((opt, idx) => (
                                <option key={idx} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <div className="absolute inset-y-0 right-0 flex items-center px-4 pointer-events-none text-gray-500">
                            <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" /></svg>
                        </div>
                    </div>
                );
            case 'checkbox':
                if (field.options && field.options.length > 0) {
                    return (
                        <div className="space-y-3 pt-2">
                            {field.options.map((opt, idx) => (
                                <label key={idx} className="flex items-center p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                                    <input
                                        type="checkbox"
                                        name={field.label}
                                        value={opt.value}
                                        onChange={(e) => {
                                            const val = opt.value;
                                            const current = formData[field.id] || [];
                                            const next = e.target.checked
                                                ? [...current, val]
                                                : current.filter((v: any) => v !== val);
                                            handleInputChange(field.id, next);
                                        }}
                                        checked={(formData[field.id] || []).includes(opt.value)}
                                        className="h-5 w-5 text-[#00A4D9] focus:ring-[#00A4D9] border-gray-300 rounded transition-all"
                                    />
                                    <span className="ml-3 text-gray-700 font-medium group-hover:text-gray-900">{opt.label}</span>
                                </label>
                            ))}
                        </div>
                    );
                }
                return (
                    <label className="flex items-center p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors max-w-max">
                        <input
                            type="checkbox"
                            name={field.label}
                            required={field.required}
                            className="h-5 w-5 text-[#00A4D9] focus:ring-[#00A4D9] border-gray-300 rounded transition-all"
                            onChange={(e) => handleInputChange(field.id, e.target.checked)}
                            checked={!!formData[field.id]}
                        />
                        <span className="ml-3 text-gray-700 font-medium">Yes, I agree</span>
                    </label>
                );
            case 'radio':
                return (
                    <div className="space-y-3 pt-2">
                        {field.options?.map((opt, idx) => (
                            <label key={idx} className="flex items-center p-3 rounded-xl border border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors group">
                                <input
                                    type="radio"
                                    name={field.label}
                                    value={opt.value}
                                    required={field.required}
                                    onChange={(e) => handleInputChange(field.id, e.target.value)}
                                    checked={formData[field.id] === opt.value}
                                    className="h-5 w-5 text-[#00A4D9] focus:ring-[#00A4D9] border-gray-300 transition-all"
                                />
                                <span className="ml-3 text-gray-700 font-medium group-hover:text-gray-900">{opt.label}</span>
                            </label>
                        ))}
                    </div>
                );
            case 'date':
                return (
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <CalendarIcon className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="date"
                            name={field.label}
                            required={field.required}
                            className={`${baseClasses} pl-10`}
                            onChange={(e) => handleInputChange(field.id, e.target.value)}
                            value={formData[field.id] || ''}
                        />
                    </div>
                );
            default:
                return <div className="text-red-500">Unsupported field type: {field.type}</div>;
        }
    }

    return (
        <div className="max-w-4xl mx-auto pb-12">
            {/* Header / Navigation */}
            <div className="mb-8">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-sm text-gray-500 hover:text-[#00A4D9] transition-colors mb-4 group"
                >
                    <ChevronLeft size={16} className="mr-1 group-hover:-translate-x-1 transition-transform" />
                    Back
                </button>

                <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 mb-6 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-2 h-full bg-[#00A4D9]"></div>
                    <div className="flex justify-between items-start">
                        <div>
                            {/* We re-use title from editor content or just text */}
                            <h1 className="text-4xl font-extrabold text-[#040E15] tracking-tight mb-3">{form.title}</h1>
                            {form.description && (
                                <p className="text-lg text-gray-600 leading-relaxed max-w-2xl">{form.description}</p>
                            )}
                        </div>
                        <div className="hidden md:flex flex-col items-end text-sm text-gray-400 gap-2">
                            {isAdmin && (
                                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                                    Admin Preview
                                </span>
                            )}
                            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                                <FileText size={14} />
                                <span>ID: {form.id.slice(-6).toUpperCase()}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg">
                                <Clock size={14} />
                                <span>Updated {format(new Date(form.updatedAt), 'MMM d, yyyy')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {error && (
                <div className="mb-8 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl flex items-start gap-4">
                    <AlertCircle className="text-red-500 shrink-0 mt-0.5" />
                    <div>
                        <h3 className="font-bold text-red-700">Submission Failed</h3>
                        <p className="text-red-600 mt-1">{error}</p>
                    </div>
                </div>
            )}

            <form ref={formRef} onSubmit={handleSubmit} className="space-y-8">
                <div className="bg-white shadow-xl shadow-gray-200/50 rounded-2xl border border-gray-100 p-8 space-y-8">
                    {fields.map((field) => (
                        <div key={field.id} className="space-y-3 group">
                            <label className="block text-base font-semibold text-gray-800 group-hover:text-[#00A4D9] transition-colors">
                                {field.label}
                                {field.required && <span className="text-red-500 ml-1" title="Required">*</span>}
                            </label>
                            <div className="relative">
                                {renderFieldInput(field)}
                            </div>
                            {field.placeholder && (
                                <p className="text-sm text-gray-400 italic">{field.placeholder}</p>
                            )}
                        </div>
                    ))}

                    {fields.length === 0 && (
                        <div className="text-center py-12 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <p className="text-gray-400">This form currently has no fields.</p>
                        </div>
                    )}
                </div>

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={isSubmitting || fields.length === 0}
                        className={`
                            relative overflow-hidden inline-flex items-center justify-center px-8 py-4
                            border border-transparent text-lg font-bold rounded-xl text-white shadow-lg
                            transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl
                            ${isSubmitting || fields.length === 0
                                ? 'bg-gray-400 cursor-not-allowed'
                                : 'bg-[#00A4D9] hover:bg-[#008ab8] active:scale-95'
                            }
                        `}
                    >
                        {isSubmitting ? (
                            <>
                                <Loader2 className="animate-spin -ml-1 mr-3 h-5 w-5" />
                                Submitting...
                            </>
                        ) : (
                            <>
                                Submit Response
                                <Send className="ml-3 h-5 w-5" />
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
