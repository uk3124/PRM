'use client';

import React, { useState } from 'react';
import { DndContext, DragOverlay, useSensor, useSensors, PointerSensor, DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { BuilderProvider, useBuilder } from './components/BuilderContext';
import Toolbox from './components/Toolbox';
import Canvas from './components/Canvas';
import PropertiesPanel from './components/PropertiesPanel';
import { FormFieldType } from '@/lib/form-engine/types';
import { Save, ChevronLeft, GripVertical } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createForm, updateForm } from '@/app/actions/form';

// Dumb wrapper to use context hooks
function BuilderLayout({ initialForm }: { initialForm: any }) {
    const {
        fields, setFields,
        activeDragId, setActiveDragId,
        addField
    } = useBuilder();

    const router = useRouter();
    const [title, setTitle] = useState(initialForm?.title || 'New Form 2.0');
    const [description, setDescription] = useState(initialForm?.description || '');
    const [status, setStatus] = useState(initialForm?.status || 'DRAFT');
    const [partnerType, setPartnerType] = useState(initialForm?.partnerType || '');
    const [saving, setSaving] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    );

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        setActiveDragId(active.id as string);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveDragId(null);

        if (!over) return;

        // 1. Reordering within Canvas
        if (!active.data.current?.isToolboxItem && over.id !== 'canvas') {
            const oldIndex = fields.findIndex((f) => f.id === active.id);
            const newIndex = fields.findIndex((f) => f.id === over.id);
            if (oldIndex !== newIndex) {
                setFields(arrayMove(fields, oldIndex, newIndex));
            }
            return;
        }

        // 2. Dropping from Toolbox
        // Note: Actual drop logic often handled by droppable container, 
        // but here we detect if we dropped OVER the canvas while dragging a toolbox item.
        // However, dnd-kit is mainly for sorting. 
        // A common pattern is: dragging toolbox item over canvas adds it.
        // We simplified: if we drop a toolbox item over the canvas (id='canvas') OR over a sortable item.
        if (active.data.current?.isToolboxItem) {
            addField(active.data.current.type as FormFieldType);
        }
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const data = {
                title, description, schema: fields, status, partnerType: partnerType || null
            };

            const result = initialForm
                ? await updateForm(initialForm.id, data)
                : await createForm(title, description, fields, status, partnerType || undefined);

            if (result.success) {
                router.push('/admin/forms');
                router.refresh();
            } else {
                alert('Saved!');
            }
        } catch (e) { console.error(e); alert('Error saving'); }
        finally { setSaving(false); }
    };

    return (
        <div className="h-screen flex flex-col bg-white overflow-hidden font-sans text-[#040E15]">
            {/* Header */}
            <div className="h-14 flex items-center justify-between px-6 border-b border-gray-200 bg-white shrink-0 z-20 shadow-sm">
                <div className="flex items-center space-x-4">
                    <Link href="/admin/forms" className="text-gray-400 hover:text-gray-800"><ChevronLeft size={20} /></Link>
                    <div className="h-6 w-[1px] bg-gray-200"></div>
                    <input value={title} onChange={(e) => setTitle(e.target.value)} className="font-bold text-gray-800 border-none focus:ring-0 p-0 text-sm w-48 placeholder-gray-400" placeholder="Form Title" />
                    <span className="text-gray-300 text-xs">v2.0</span>
                </div>

                <div className="flex items-center space-x-3">
                    <select value={partnerType} onChange={(e) => setPartnerType(e.target.value)} className="text-xs border-gray-200 rounded text-gray-600 focus:border-[#00BDD5] focus:ring-[#00BDD5]">
                        <option value="">Target: All Types</option>
                        {['Distributor', 'Reseller', 'GSI'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                    <div className="flex bg-gray-100 rounded p-0.5">
                        <button onClick={() => setStatus('DRAFT')} className={`px-3 py-1 text-[10px] font-bold rounded-sm transition-all ${status === 'DRAFT' ? 'bg-white shadow text-gray-800' : 'text-gray-400'}`}>DRAFT</button>
                        <button onClick={() => setStatus('PUBLISHED')} className={`px-3 py-1 text-[10px] font-bold rounded-sm transition-all ${status === 'PUBLISHED' ? 'bg-green-500 shadow text-white' : 'text-gray-400'}`}>LIVE</button>
                    </div>
                    <button onClick={handleSave} disabled={saving} className="bg-[#00BDD5] text-white px-4 py-1.5 rounded text-xs font-bold hover:bg-[#00a8be] flex items-center gap-2 transition-colors">
                        <Save size={14} /> {saving ? 'Saving...' : 'Save'}
                    </button>
                </div>
            </div>

            {/* DND Area */}
            <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
                <div className="flex-1 flex overflow-hidden">
                    <Toolbox />
                    <Canvas />
                    <PropertiesPanel />
                </div>

                {/* Visual overlay when dragging */}
                <DragOverlay>
                    {activeDragId ? (
                        <div className="bg-white p-3 rounded shadow-lg border border-[#00BDD5] opacity-90 cursor-grabbing flex items-center gap-2 w-48 z-50">
                            <GripVertical size={16} className="text-gray-400" />
                            <span className="text-sm font-medium text-gray-700">Moving Item...</span>
                        </div>
                    ) : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
}

export default function FormBuilderClient({ initialForm }: { initialForm?: any }) {
    return (
        <BuilderProvider initialFields={initialForm?.schema || []}>
            <BuilderLayout initialForm={initialForm} />
        </BuilderProvider>
    );
}
