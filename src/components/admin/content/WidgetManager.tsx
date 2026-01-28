"use client";

import { useState } from "react";
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from "@dnd-kit/core";
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
    Loader2,
    Plus,
    Trash2,
    GripVertical,
    Pencil,
    LayoutGrid,
} from "lucide-react";
import Image from "next/image";
import { reorderWidgets, saveWidget, deleteWidget } from "@/app/actions/content";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

interface Widget {
    id: string;
    title: string;
    description?: string | null;
    imageUrl?: string | null;
    linkUrl: string;
    category?: string | null;
    active: boolean;
    order: number;
}

interface WidgetManagerProps {
    initialWidgets: Widget[];
}

function SortableItem({
    widget,
    onEdit,
    onDelete,
}: {
    widget: Widget;
    onEdit: (widget: Widget) => void;
    onDelete: (id: string) => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: widget.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="bg-gray-800 rounded-lg p-4 mb-3 flex items-center gap-4 border border-gray-700 shadow-sm"
        >
            <div {...attributes} {...listeners} className="cursor-grab touch-none p-1 hover:bg-gray-700 rounded text-gray-400">
                <GripVertical size={20} />
            </div>

            <div className="relative w-16 h-16 bg-gray-700 rounded overflow-hidden flex-shrink-0 flex items-center justify-center text-gray-500">
                {widget.imageUrl ? (
                    <Image
                        src={widget.imageUrl}
                        alt={widget.title}
                        fill
                        className="object-cover"
                        sizes="64px"
                    />
                ) : (
                    <LayoutGrid size={24} />
                )}
            </div>

            <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{widget.title}</h3>
                {widget.description && (
                    <p className="text-sm text-gray-400 truncate">{widget.description}</p>
                )}
                <div className="flex items-center gap-2 mt-1">
                    <span
                        className={`text-xs px-2 py-0.5 rounded-full ${widget.active
                            ? "bg-green-500/10 text-green-500 border border-green-500/20"
                            : "bg-gray-700 text-gray-400 border border-gray-600"
                            }`}
                    >
                        {widget.active ? "Active" : "Inactive"}
                    </span>
                    {widget.category && (
                        <span className="text-xs text-gray-400 bg-gray-700 px-1.5 py-0.5 rounded">
                            {widget.category}
                        </span>
                    )}
                    <span className="text-xs text-blue-400 truncate max-w-[200px]">
                        {widget.linkUrl}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(widget);
                    }}
                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <Pencil size={18} />
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(widget.id);
                    }}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>
    );
}

export default function WidgetManager({ initialWidgets }: WidgetManagerProps) {
    const [widgets, setWidgets] = useState(initialWidgets);
    const [isEditing, setIsEditing] = useState(false);
    const [editingWidget, setEditingWidget] = useState<Partial<Widget>>({});
    const [isSaving, setIsSaving] = useState(false);

    // Confirmation Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [widgetToDelete, setWidgetToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setWidgets((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over.id);

                const newItems = arrayMove(items, oldIndex, newIndex);

                const updates = newItems.map((item, index) => ({
                    id: item.id,
                    order: index,
                }));
                reorderWidgets(updates);

                return newItems;
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const dataToSave = {
                id: editingWidget.id,
                title: editingWidget.title || "",
                description: editingWidget.description || undefined,
                imageUrl: editingWidget.imageUrl || undefined,
                linkUrl: editingWidget.linkUrl || "",
                category: editingWidget.category || undefined,
                active: editingWidget.active
            };

            await saveWidget(dataToSave);
            window.location.reload();
        } catch (error) {
            console.error("Failed to save widget", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleCreate = () => {
        setEditingWidget({ active: true });
        setIsEditing(true);
    };

    const handleEdit = (widget: Widget) => {
        setEditingWidget({
            ...widget,
            description: widget.description || "",
            imageUrl: widget.imageUrl || "",
            category: widget.category || ""
        });
        setIsEditing(true);
    };

    const handleDeleteRequest = (id: string) => {
        setWidgetToDelete(id);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!widgetToDelete) return;

        setIsDeleting(true);
        try {
            await deleteWidget(widgetToDelete);
            setWidgets(widgets.filter((w) => w.id !== widgetToDelete));
            setDeleteModalOpen(false);
            setWidgetToDelete(null);
        } catch (error) {
            console.error("Failed to delete widget", error);
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Dashboard Widgets</h2>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-4 py-2 bg-[#00A4D9] hover:bg-[#008cb9] text-white rounded-lg transition-colors font-medium"
                >
                    <Plus size={18} />
                    Add Widget
                </button>
            </div>

            <DndContext
                id="widget-dnd-context"
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={widgets.map((w) => w.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-3">
                        {widgets.length === 0 ? (
                            <div className="text-center py-10 bg-gray-800 rounded-lg border border-gray-700 border-dashed text-gray-400">
                                No widgets found. Add one to get started.
                            </div>
                        ) : (
                            widgets.map((widget) => (
                                <SortableItem
                                    key={widget.id}
                                    widget={widget}
                                    onEdit={handleEdit}
                                    onDelete={handleDeleteRequest}
                                />
                            ))
                        )}
                    </div>
                </SortableContext>
            </DndContext>

            {/* Edit Modal */}
            {isEditing && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                    <div className="bg-[#0B161E] border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <div className="p-6 space-y-4">
                            <h3 className="text-xl font-bold text-white">
                                {editingWidget.id ? "Edit Widget" : "New Widget"}
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Title <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editingWidget.title || ""}
                                        onChange={(e) =>
                                            setEditingWidget({ ...editingWidget, title: e.target.value })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={editingWidget.description || ""}
                                        onChange={(e) =>
                                            setEditingWidget({ ...editingWidget, description: e.target.value })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Link URL <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editingWidget.linkUrl || ""}
                                        onChange={(e) =>
                                            setEditingWidget({ ...editingWidget, linkUrl: e.target.value })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Image URL
                                    </label>
                                    <input
                                        type="url"
                                        value={editingWidget.imageUrl || ""}
                                        onChange={(e) =>
                                            setEditingWidget({ ...editingWidget, imageUrl: e.target.value })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                        placeholder="Optional - leaving blank shows default icon"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Category
                                    </label>
                                    <select
                                        value={editingWidget.category || ""}
                                        onChange={(e) => setEditingWidget({ ...editingWidget, category: e.target.value })}
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    >
                                        <option value="">Select a category</option>
                                        <option value="Training">Training</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Resources">Resources</option>
                                        <option value="Support">Support</option>
                                        <option value="Tools">Tools</option>
                                    </select>
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <input
                                        type="checkbox"
                                        id="activeWidget"
                                        checked={editingWidget.active ?? true}
                                        onChange={(e) => setEditingWidget({ ...editingWidget, active: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-[#00A4D9] focus:ring-[#00A4D9]"
                                    />
                                    <label htmlFor="activeWidget" className="text-sm font-medium text-white select-none">
                                        Active (visible on portal)
                                    </label>
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-gray-700 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isSaving}
                                        className="flex items-center gap-2 px-6 py-2 bg-[#00A4D9] hover:bg-[#008cb9] text-white rounded-lg transition-colors font-medium disabled:opacity-50"
                                    >
                                        {isSaving && <Loader2 size={16} className="animate-spin" />}
                                        Save Widget
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
            <ConfirmationModal
                isOpen={deleteModalOpen}
                onClose={() => setDeleteModalOpen(false)}
                onConfirm={handleConfirmDelete}
                title="Delete Widget?"
                message="Are you sure you want to delete this widget? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    );
}
