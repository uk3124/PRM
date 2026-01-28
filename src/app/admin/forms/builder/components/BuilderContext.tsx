'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { FormField, FormFieldType, FormSchema } from '@/lib/form-engine/types';

interface BuilderContextType {
    fields: FormSchema;
    setFields: (fields: FormSchema) => void;

    selectedFieldId: string | null;
    setSelectedFieldId: (id: string | null) => void;

    addField: (type: FormFieldType) => void;
    updateField: (id: string, updates: Partial<FormField>) => void;
    deleteField: (id: string) => void;

    // Drag & Drop
    activeDragId: string | null;
    setActiveDragId: (id: string | null) => void;
}

const BuilderContext = createContext<BuilderContextType | undefined>(undefined);

export function BuilderProvider({ children, initialFields = [] }: { children: ReactNode, initialFields?: FormSchema }) {
    const [fields, setFields] = useState<FormSchema>(initialFields);
    const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
    const [activeDragId, setActiveDragId] = useState<string | null>(null);

    const generateId = () => Math.random().toString(36).substr(2, 9);

    const addField = (type: FormFieldType) => {
        const newField: FormField = {
            id: generateId(),
            type,
            label: type === 'section' ? 'Section Header' : `New ${type}`,
            required: false,
            style: { width: 'full' },
            options: ['select', 'radio', 'duallist', 'checkbox'].includes(type)
                ? [{ label: 'Option 1', value: 'opt1' }]
                : undefined
        };
        setFields([...fields, newField]);
        setSelectedFieldId(newField.id);
    };

    const updateField = (id: string, updates: Partial<FormField>) => {
        setFields(fields.map(f => f.id === id ? { ...f, ...updates } : f));
    };

    const deleteField = (id: string) => {
        setFields(fields.filter(f => f.id !== id));
        if (selectedFieldId === id) setSelectedFieldId(null);
    };

    return (
        <BuilderContext.Provider value={{
            fields, setFields,
            selectedFieldId, setSelectedFieldId,
            addField, updateField, deleteField,
            activeDragId, setActiveDragId
        }}>
            {children}
        </BuilderContext.Provider>
    );
}

export function useBuilder() {
    const context = useContext(BuilderContext);
    if (!context) throw new Error('useBuilder must be used within a BuilderProvider');
    return context;
}
