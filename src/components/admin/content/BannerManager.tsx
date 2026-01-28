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
    Image as ImageIcon,
} from "lucide-react";
import Image from "next/image";
import { reorderBanners, saveBanner, deleteBanner } from "@/app/actions/content";
import { ConfirmationModal } from "@/components/ui/ConfirmationModal";

interface Banner {
    id: string;
    title: string;
    subtitle?: string | null;
    description?: string | null;
    imageUrl: string;
    ctaText?: string | null;
    ctaLink?: string | null;
    active: boolean;
    order: number;
}

interface BannerManagerProps {
    initialBanners: Banner[];
}

function SortableItem({
    banner,
    onEdit,
    onDelete,
}: {
    banner: Banner;
    onEdit: (banner: Banner) => void;
    onDelete: (id: string) => void;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: banner.id });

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

            <div className="relative w-24 h-16 bg-gray-700 rounded overflow-hidden flex-shrink-0">
                <Image
                    src={banner.imageUrl}
                    alt={banner.title}
                    fill
                    className="object-cover"
                    sizes="96px"
                />
            </div>

            <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{banner.title}</h3>
                {banner.subtitle && (
                    <p className="text-sm text-gray-400 truncate">{banner.subtitle}</p>
                )}
                <div className="flex items-center gap-2 mt-1">
                    <span
                        className={`text-xs px-2 py-0.5 rounded-full ${banner.active
                            ? "bg-green-500/10 text-green-500 border border-green-500/20"
                            : "bg-gray-700 text-gray-400 border border-gray-600"
                            }`}
                    >
                        {banner.active ? "Active" : "Inactive"}
                    </span>
                    {banner.ctaLink && (
                        <span className="text-xs text-blue-400 truncate max-w-[200px]">
                            {banner.ctaLink}
                        </span>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onEdit(banner);
                    }}
                    className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition-colors"
                >
                    <Pencil size={18} />
                </button>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onDelete(banner.id);
                    }}
                    className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors"
                >
                    <Trash2 size={18} />
                </button>
            </div>
        </div>
    );
}

export default function BannerManager({ initialBanners }: BannerManagerProps) {
    const [banners, setBanners] = useState(initialBanners);
    const [isEditing, setIsEditing] = useState(false);
    const [editingBanner, setEditingBanner] = useState<Partial<Banner>>({});
    const [isSaving, setIsSaving] = useState(false);

    // Confirmation Modal State
    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [bannerToDelete, setBannerToDelete] = useState<string | null>(null);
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
            setBanners((items) => {
                const oldIndex = items.findIndex((item) => item.id === active.id);
                const newIndex = items.findIndex((item) => item.id === over.id);

                const newItems = arrayMove(items, oldIndex, newIndex);

                // Optimistic update, then sync to server
                const updates = newItems.map((item, index) => ({
                    id: item.id,
                    order: index,
                }));
                reorderBanners(updates); // Fire and forget (or handle error)

                return newItems;
            });
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            // Prepare data for server action, explicit cast for types compatibility
            const dataToSave = {
                id: editingBanner.id,
                title: editingBanner.title || "",
                subtitle: editingBanner.subtitle || undefined,
                description: editingBanner.description || undefined,
                imageUrl: editingBanner.imageUrl || "",
                ctaText: editingBanner.ctaText || undefined,
                ctaLink: editingBanner.ctaLink || undefined,
                active: editingBanner.active
            };

            await saveBanner(dataToSave);
            // Ideally refresh from server, but for now we might need to reload or optimistic update
            // A simple window.location.reload() or router.refresh() works but let's just close for now
            // Logic: The parent page will likely pass new initialBanners if we revalidatePath
            setIsEditing(false);
            setEditingBanner({});
            // Note: In a real app we'd await router.refresh() or similar to update local state without reload
            // But revalidatePath causes server component re-render, we need client side to reflect that.
            // Since this is a client component taking initialBanners, we might need to fetch updated list
            // or just reload.
            window.location.reload();
        } catch (error) {
            console.error("Failed to save banner", error);
            // alert("Failed to save banner"); // Replaced with console error for now or toast later
        } finally {
            setIsSaving(false);
        }
    };

    const handleCreate = () => {
        setEditingBanner({ active: true });
        setIsEditing(true);
    };

    const handleEdit = (banner: Banner) => {
        setEditingBanner({
            ...banner,
            // Ensure nulls are undefined or empty strings for inputs
            subtitle: banner.subtitle || "",
            description: banner.description || "",
            ctaText: banner.ctaText || "",
            ctaLink: banner.ctaLink || ""
        });
        setIsEditing(true);
    };

    const handleDeleteRequest = (id: string) => {
        setBannerToDelete(id);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!bannerToDelete) return;

        setIsDeleting(true);
        try {
            await deleteBanner(bannerToDelete);
            setBanners(banners.filter((b) => b.id !== bannerToDelete));
            setDeleteModalOpen(false);
            setBannerToDelete(null);
        } catch (error) {
            console.error("Failed to delete banner", error);
        } finally {
            setIsDeleting(false);
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Hero Banners</h2>
                <button
                    onClick={handleCreate}
                    className="flex items-center gap-2 px-4 py-2 bg-[#00A4D9] hover:bg-[#008cb9] text-white rounded-lg transition-colors font-medium"
                >
                    <Plus size={18} />
                    Add Banner
                </button>
            </div>

            <DndContext
                id="banner-dnd-context"
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
            >
                <SortableContext
                    items={banners.map((b) => b.id)}
                    strategy={verticalListSortingStrategy}
                >
                    <div className="space-y-3">
                        {banners.length === 0 ? (
                            <div className="text-center py-10 bg-gray-800 rounded-lg border border-gray-700 border-dashed text-gray-400">
                                No banners found. Add one to get started.
                            </div>
                        ) : (
                            banners.map((banner) => (
                                <SortableItem
                                    key={banner.id}
                                    banner={banner}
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
                                {editingBanner.id ? "Edit Banner" : "New Banner"}
                            </h3>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Title <span className="text-red-400">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={editingBanner.title || ""}
                                        onChange={(e) =>
                                            setEditingBanner({ ...editingBanner, title: e.target.value })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Subtitle
                                    </label>
                                    <input
                                        type="text"
                                        value={editingBanner.subtitle || ""}
                                        onChange={(e) =>
                                            setEditingBanner({ ...editingBanner, subtitle: e.target.value })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Image URL <span className="text-red-400">*</span>
                                    </label>
                                    <div className="flex gap-2">
                                        <input
                                            type="url"
                                            required
                                            value={editingBanner.imageUrl || ""}
                                            onChange={(e) =>
                                                setEditingBanner({ ...editingBanner, imageUrl: e.target.value })
                                            }
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                            placeholder="https://example.com/image.jpg"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Enter a direct URL to an image.
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">
                                        Description
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={editingBanner.description || ""}
                                        onChange={(e) =>
                                            setEditingBanner({
                                                ...editingBanner,
                                                description: e.target.value,
                                            })
                                        }
                                        className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">
                                            CTA Text
                                        </label>
                                        <input
                                            type="text"
                                            value={editingBanner.ctaText || ""}
                                            onChange={(e) =>
                                                setEditingBanner({ ...editingBanner, ctaText: e.target.value })
                                            }
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-1">
                                            CTA Link
                                        </label>
                                        <input
                                            type="text"
                                            value={editingBanner.ctaLink || ""}
                                            onChange={(e) =>
                                                setEditingBanner({ ...editingBanner, ctaLink: e.target.value })
                                            }
                                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 pt-2">
                                    <input
                                        type="checkbox"
                                        id="active"
                                        checked={editingBanner.active ?? true}
                                        onChange={(e) => setEditingBanner({ ...editingBanner, active: e.target.checked })}
                                        className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-[#00A4D9] focus:ring-[#00A4D9]"
                                    />
                                    <label htmlFor="active" className="text-sm font-medium text-white select-none">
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
                                        Save Banner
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
                title="Delete Banner?"
                message="Are you sure you want to delete this banner? This action cannot be undone."
                confirmText="Delete"
                cancelText="Cancel"
                isDestructive={true}
                isLoading={isDeleting}
            />
        </div>
    );
}
