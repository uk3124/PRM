'use client';

import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useBuilder } from './BuilderContext';
import { FormField } from '@/lib/form-engine/types';
import { Trash2, GripVertical, Copy, Type, AlignLeft, Hash, Mail, List, CheckSquare, CircleDot, Calendar, SplitSquareHorizontal, Heading, Upload, Box, Monitor, ToggleLeft, Star, Minus, AlertCircle } from 'lucide-react';

const icons: Record<string, any> = {
    text: Type, textarea: AlignLeft, number: Hash, email: Mail, password: Hash,
    select: List, checkbox: CheckSquare, radio: CircleDot, duallist: SplitSquareHorizontal,
    date: Calendar, file: Upload, section: Heading, box: Box, card: Monitor,
    switch: ToggleLeft, rating: Star, divider: Minus, alert: AlertCircle, typography: Type
};

export default function SortableField({ field }: { field: FormField }) {
    const { selectedFieldId, setSelectedFieldId, deleteField, addField } = useBuilder();

    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: field.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
    };

    const isSelected = selectedFieldId === field.id;
    const Icon = icons[field.type] || Type;

    // Helper to render preview
    const renderPreview = () => {
        switch (field.type) {
            case 'section':
                return <h3 className="text-xl font-bold text-gray-800 pb-2 border-b-2 border-gray-100">{field.label}</h3>;
            case 'divider':
                return <hr className="border-t border-gray-300 my-4" />;
            case 'alert':
                return <div className="bg-blue-50 border-l-4 border-blue-500 p-4 text-blue-700">{field.label || 'Info Text'}</div>;
            case 'typography':
                return <p className="text-gray-700">{field.label || 'Static text content'}</p>;
            case 'box':
            case 'card':
                return <div className="border border-dashed border-gray-300 p-8 rounded bg-gray-50 flex items-center justify-center text-gray-400">Container ({field.type})</div>;
            default:
                return (
                    <div className="pointer-events-none opacity-80">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            {field.label} {field.required && <span className="text-red-500">*</span>}
                        </label>
                        {field.type === 'textarea' ? (
                            <textarea className="w-full border border-gray-300 rounded-md shadow-sm p-2 h-20 bg-white" disabled />
                        ) : field.type === 'select' ? (
                            <select className="w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white" disabled><option>Select...</option></select>
                        ) : field.type === 'checkbox' || field.type === 'switch' ? (
                            <div className="flex items-center space-x-2"><div className={`w-4 h-4 border ${field.type === 'switch' ? 'w-8 rounded-full' : 'rounded'} border-gray-300`}></div><span className="text-sm text-gray-500">Option</span></div>
                        ) : field.type === 'radio' ? (
                            <div className="space-y-1"><div className="flex items-center space-x-2"><div className="w-4 h-4 rounded-full border border-gray-300"></div><span className="text-sm text-gray-500">Option 1</span></div></div>
                        ) : (
                            <input className="w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white" disabled placeholder={field.placeholder} />
                        )}
                        {field.helperText && <p className="text-xs text-gray-500 mt-1">{field.helperText}</p>}
                    </div>
                );
        }
    };

    // Calculate width class
    const widthClass = field.style?.width === 'half' ? 'w-1/2' :
        field.style?.width === '1/3' ? 'w-1/3' :
            field.style?.width === '2/3' ? 'w-2/3' : 'w-full';

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`px-2 mb-4 transition-all duration-200 ${widthClass}`}
        >
            <div
                className={`
                    relative group border rounded-lg p-4 cursor-pointer transition-all hover:shadow-md bg-white
                    ${isSelected ? 'border-[#00BDD5] ring-1 ring-[#00BDD5] z-10' : 'border-gray-200 hover:border-gray-300'}
                `}
                onClick={(e) => { e.stopPropagation(); setSelectedFieldId(field.id); }}
            >
                {/* Drag Handle */}
                <div
                    {...attributes}
                    {...listeners}
                    className="absolute top-2 left-2 p-1 text-gray-300 hover:text-gray-600 cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
                >
                    <GripVertical size={16} />
                </div>

                {/* Actions */}
                <div className="absolute top-2 right-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white shadow-sm rounded border border-gray-100">
                    <button onClick={(e) => { e.stopPropagation(); deleteField(field.id); }} className="p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 rounded"><Trash2 size={14} /></button>
                </div>

                {/* Content */}
                <div className="pl-6">
                    {renderPreview()}
                </div>

                {field.rules && field.rules.length > 0 && (
                    <div className="absolute bottom-2 right-2 text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded-full flex items-center">
                        Conditional
                    </div>
                )}
            </div>
        </div>
    );
}
