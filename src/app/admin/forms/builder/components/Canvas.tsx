'use client';

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useBuilder } from './BuilderContext';
import SortableField from './SortableField';
import { Plus } from 'lucide-react';

export default function Canvas() {
    const { fields, activeDragId, selectedFieldId, setSelectedFieldId } = useBuilder();
    const { setNodeRef, isOver } = useDroppable({
        id: 'canvas',
    });

    return (
        <div className="flex-1 bg-gray-100/50 p-8 overflow-y-auto flex justify-center clickable-bg" onClick={() => setSelectedFieldId(null)}>
            <div
                ref={setNodeRef}
                className={`
                    w-full max-w-4xl bg-white min-h-[800px] h-fit rounded-xl shadow-sm border transition-all duration-200 p-8 mb-20
                    ${isOver ? 'ring-2 ring-[#00BDD5] bg-[#F0FAFC]' : 'border-gray-200'}
                `}
                onClick={(e) => e.stopPropagation()}
            >
                {fields.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 rounded-lg bg-gray-50/50 min-h-[400px]">
                        <Plus size={48} className="mb-4 text-gray-300" />
                        <p className="text-lg font-medium">Drag components here</p>
                        <p className="text-sm mt-2">from the toolbox on the left</p>
                    </div>
                ) : (
                    <SortableContext items={fields.map(f => f.id)} strategy={verticalListSortingStrategy}>
                        <div className="flex flex-wrap -mx-2">
                            {fields.map((field) => (
                                <SortableField key={field.id} field={field} />
                            ))}
                        </div>
                    </SortableContext>
                )}
            </div>
        </div>
    );
}
