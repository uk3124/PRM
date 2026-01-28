'use client';

import React, { useState } from 'react';
import { useBuilder } from './BuilderContext';
import { Trash2, Plus, Info } from 'lucide-react';

export default function PropertiesPanel() {
    const { selectedFieldId, fields, updateField } = useBuilder();
    const [activeTab, setActiveTab] = useState<'main' | 'style' | 'rules'>('main');

    const field = fields.find(f => f.id === selectedFieldId);

    if (!field) {
        return (
            <div className="w-80 bg-white border-l border-gray-200 p-8 flex flex-col items-center justify-center text-center text-gray-400">
                <p>Select an element on the canvas to edit its properties.</p>
            </div>
        );
    }

    const availableFieldsForRules = fields.filter(f => f.id !== field.id && ['select', 'radio', 'checkbox', 'switch'].includes(f.type));

    return (
        <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
            {/* Tabs */}
            <div className="flex border-b border-gray-200">
                {['main', 'style', 'rules'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab as any)}
                        className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wider ${activeTab === tab ? 'text-[#00BDD5] border-b-2 border-[#00BDD5]' : 'text-gray-500 hover:text-gray-800'
                            }`}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">

                {/* MAIN TAB */}
                {activeTab === 'main' && (
                    <>
                        <div>
                            <label className="label">Field Label</label>
                            <input
                                className="input"
                                value={field.label}
                                onChange={(e) => updateField(field.id, { label: e.target.value })}
                            />
                        </div>

                        {!['section', 'divider', 'alert', 'typography', 'box', 'card'].includes(field.type) && (
                            <>
                                <div>
                                    <label className="label">Placeholder</label>
                                    <input
                                        className="input"
                                        value={field.placeholder || ''}
                                        onChange={(e) => updateField(field.id, { placeholder: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="label">Helper Text</label>
                                    <input
                                        className="input"
                                        value={field.helperText || ''}
                                        onChange={(e) => updateField(field.id, { helperText: e.target.value })}
                                    />
                                </div>
                                <div className="flex items-center justify-between pt-2">
                                    <label className="text-sm text-gray-700">Required</label>
                                    <input
                                        type="checkbox"
                                        checked={field.required}
                                        onChange={(e) => updateField(field.id, { required: e.target.checked })}
                                        className="checkbox"
                                    />
                                </div>
                            </>
                        )}

                        {/* Options Editor */}
                        {['select', 'radio', 'duallist', 'checkbox'].includes(field.type) && (
                            <div className="border-t border-gray-100 pt-4 mt-2">
                                <label className="label mb-2">Options</label>
                                <div className="space-y-2">
                                    {field.options?.map((opt, idx) => (
                                        <div key={idx} className="flex gap-2">
                                            <input
                                                className="input py-1 text-xs"
                                                value={opt.label}
                                                onChange={(e) => {
                                                    const newOpts = [...(field.options || [])];
                                                    newOpts[idx] = { ...opt, label: e.target.value, value: e.target.value };
                                                    updateField(field.id, { options: newOpts });
                                                }}
                                            />
                                            <button
                                                onClick={() => updateField(field.id, { options: field.options?.filter((_, i) => i !== idx) })}
                                                className="text-gray-400 hover:text-red-500"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        onClick={() => updateField(field.id, { options: [...(field.options || []), { label: 'New Option', value: `option-${Date.now()}` }] })}
                                        className="text-xs text-[#00BDD5] font-medium flex items-center mt-2 hover:underline"
                                    >
                                        <Plus size={12} className="mr-1" /> Add Option
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Content for text blocks */}
                        {['typography', 'alert'].includes(field.type) && (
                            <div>
                                <label className="label">Content / Text</label>
                                <textarea
                                    className="input min-h-[100px]"
                                    value={field.content || field.label}
                                    onChange={(e) => updateField(field.id, { label: e.target.value })}
                                />
                            </div>
                        )}
                    </>
                )}

                {/* STYLE TAB */}
                {activeTab === 'style' && (
                    <div className="space-y-4">
                        <div>
                            <label className="label">Width</label>
                            <div className="grid grid-cols-2 gap-2">
                                {['full', 'half', '1/3', '2/3'].map(w => (
                                    <button
                                        key={w}
                                        onClick={() => updateField(field.id, { style: { ...field.style, width: w as any } })}
                                        className={`py-2 text-xs border rounded ${field.style?.width === w || (!field.style?.width && w === 'full') ? 'bg-[#F0FAFC] border-[#00BDD5] text-[#00BDD5]' : 'border-gray-200 text-gray-600'}`}
                                    >
                                        {w === 'full' ? '100%' : w === 'half' ? '50%' : w}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* RULES TAB */}
                {activeTab === 'rules' && (
                    <div className="space-y-4">
                        <div className="bg-blue-50 p-3 rounded text-xs text-blue-700 flex gap-2">
                            <Info size={16} className="shrink-0" />
                            <p>Display this field only when the following conditions are met.</p>
                        </div>

                        {field.rules?.map((rule, idx) => (
                            <div key={idx} className="p-3 bg-gray-50 border border-gray-200 rounded space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-gray-500">IF</span>
                                    <button onClick={() => updateField(field.id, { rules: field.rules?.filter((_, i) => i !== idx) })} className="text-red-400"><Trash2 size={12} /></button>
                                </div>
                                <select
                                    className="input text-xs"
                                    value={rule.fieldId}
                                    onChange={(e) => {
                                        const newRules = [...(field.rules || [])];
                                        newRules[idx] = { ...rule, fieldId: e.target.value };
                                        updateField(field.id, { rules: newRules });
                                    }}
                                >
                                    <option value="">Select Field...</option>
                                    {availableFieldsForRules.map(f => <option key={f.id} value={f.id}>{f.label}</option>)}
                                </select>
                                <select
                                    className="input text-xs"
                                    value={rule.operator}
                                    onChange={(e) => {
                                        const newRules = [...(field.rules || [])];
                                        newRules[idx] = { ...rule, operator: e.target.value as any };
                                        updateField(field.id, { rules: newRules });
                                    }}
                                >
                                    <option value="equals">Equals</option>
                                    <option value="notEquals">Not Equals</option>
                                    <option value="contains">Contains</option>
                                </select>
                                <input
                                    className="input text-xs"
                                    placeholder="Value..."
                                    value={String(rule.value || '')}
                                    onChange={(e) => {
                                        const newRules = [...(field.rules || [])];
                                        newRules[idx] = { ...rule, value: e.target.value };
                                        updateField(field.id, { rules: newRules });
                                    }}
                                />
                            </div>
                        ))}

                        <button
                            onClick={() => updateField(field.id, { rules: [...(field.rules || []), { id: Date.now().toString(), fieldId: '', operator: 'equals', value: '' }] })}
                            className="w-full py-2 border border-dashed border-[#00BDD5] text-[#00BDD5] text-xs font-medium rounded hover:bg-[#F0FAFC]"
                        >
                            + Add Condition
                        </button>
                    </div>
                )}

            </div>

            {/* Styles for this component */}
            <style jsx>{`
                .label { display: block; font-size: 0.75rem; font-weight: 600; color: #6b7280; margin-bottom: 0.25rem; }
                .input { width: 100%; border: 1px solid #d1d5db; border-radius: 0.375rem; padding: 0.5rem; font-size: 0.875rem; outline: none; transition: border-color 0.2s; }
                .input:focus { border-color: #00BDD5; ring: 1px solid #00BDD5; }
                .checkbox { height: 1rem; width: 1rem; color: #00BDD5; border-radius: 0.25rem; border: 1px solid #d1d5db; }
            `}</style>
        </div>
    );
}
