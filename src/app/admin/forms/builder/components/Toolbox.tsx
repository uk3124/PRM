'use client';

import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { FormFieldType } from '@/lib/form-engine/types';
import {
    Type, AlignLeft, Hash, Mail, List, CheckSquare, CircleDot,
    Calendar, SplitSquareHorizontal, Heading, Upload,
    Box, Monitor, ToggleLeft, Activity, Star, Minus, AlertCircle
} from 'lucide-react';

export default function Toolbox() {
    const categories = [
        {
            title: 'Inputs',
            items: [
                { type: 'text', label: 'Text Input', icon: Type },
                { type: 'textarea', label: 'Text Area', icon: AlignLeft },
                { type: 'number', label: 'Number', icon: Hash },
                { type: 'email', label: 'Email', icon: Mail },
                { type: 'password', label: 'Password', icon: Hash }, // using Hash for now
                { type: 'date', label: 'Date Picker', icon: Calendar },
                { type: 'select', label: 'Dropdown', icon: List },
                { type: 'duallist', label: 'Dual List', icon: SplitSquareHorizontal },
                { type: 'file', label: 'File Upload', icon: Upload },
            ]
        },
        {
            title: 'Selection',
            items: [
                { type: 'checkbox', label: 'Checkbox', icon: CheckSquare },
                { type: 'radio', label: 'Radio Group', icon: CircleDot },
                { type: 'switch', label: 'Switch', icon: ToggleLeft },
                { type: 'rating', label: 'Rating', icon: Star },
                // { type: 'slider', label: 'Slider', icon: Activity },
            ]
        },
        {
            title: 'Layout & Display',
            items: [
                { type: 'section', label: 'Section Header', icon: Heading },
                { type: 'divider', label: 'Divider', icon: Minus },
                { type: 'alert', label: 'Alert / Info', icon: AlertCircle },
                { type: 'typography', label: 'Text Block', icon: Type },
                { type: 'box', label: 'Box / Container', icon: Box },
                { type: 'card', label: 'Card', icon: Monitor },
            ]
        }
    ];

    return (
        <div className="w-64 bg-gray-50 border-r border-gray-200 h-full overflow-y-auto flex flex-col">
            <div className="p-4 border-b border-gray-200 bg-white">
                <h2 className="text-sm font-bold text-[#040E15] uppercase tracking-wider">Components</h2>
            </div>

            <div className="p-4 space-y-6">
                {categories.map((cat, idx) => (
                    <div key={idx}>
                        <h3 className="text-xs font-semibold text-gray-400 mb-3 ml-1">{cat.title}</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {cat.items.map((item) => (
                                <DraggableToolboxItem key={item.type} type={item.type as FormFieldType} label={item.label} icon={item.icon} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function DraggableToolboxItem({ type, label, icon: Icon }: { type: FormFieldType, label: string, icon: any }) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: `toolbox-${type}`,
        data: { type, isToolboxItem: true }
    });

    return (
        <div
            ref={setNodeRef}
            {...listeners}
            {...attributes}
            className={`
                flex flex-col items-center justify-center p-3 rounded-lg border cursor-grab hover:shadow-md transition-all
                ${isDragging ? 'opacity-50 bg-gray-100 border-dashed' : 'bg-white border-gray-200 hover:border-[#00BDD5] hover:text-[#00BDD5] text-gray-600'}
            `}
        >
            <Icon size={20} className="mb-2" />
            <span className="text-[10px] font-medium text-center leading-tight">{label}</span>
        </div>
    );
}
