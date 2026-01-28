"use client";

import { useState, useCallback } from "react";
import { Plus, Edit, Trash2, ChevronRight, ChevronDown, ExternalLink, FileText, GripVertical, Eye, HelpCircle } from "lucide-react";
import { saveNavigationItem, deleteNavigationItem, reorderNavigationItems } from "@/app/actions/content";
import Link from "next/link";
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
    useSortable,
    verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface NavItemPage {
    id: string;
    slug: string;
    title: string;
}

interface NavItem {
    id: string;
    label: string;
    slug: string | null;
    externalUrl: string | null;
    icon: string | null;
    order: number;
    active: boolean;
    parentId: string | null;
    visibilityFilter: string | null;
    page: NavItemPage | null;
    children?: NavItem[];
}

interface Page {
    id: string;
    slug: string;
    title: string;
}

interface NavigationManagerProps {
    initialItems: NavItem[];
    pages: Page[];
}

// Sortable Item Component
function SortableNavItem({
    item,
    depth,
    isExpanded,
    onToggleExpand,
    onEdit,
    onDelete,
    onAddChild,
    expandedItems,
}: {
    item: NavItem;
    depth: number;
    isExpanded: boolean;
    onToggleExpand: (id: string) => void;
    onEdit: (item: NavItem) => void;
    onDelete: (id: string) => void;
    onAddChild: (parentId: string) => void;
    expandedItems: Set<string>;
}) {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: item.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const hasChildren = item.children && item.children.length > 0;

    return (
        <div ref={setNodeRef} style={style}>
            <div
                className={`flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 ${depth > 0 ? "pl-10 bg-gray-50/50" : ""
                    } ${isDragging ? "shadow-lg bg-white rounded-lg z-10" : ""}`}
            >
                <button
                    {...attributes}
                    {...listeners}
                    className="p-1 cursor-grab active:cursor-grabbing hover:bg-gray-200 rounded"
                >
                    <GripVertical size={16} className="text-gray-400" />
                </button>

                {hasChildren ? (
                    <button
                        onClick={() => onToggleExpand(item.id)}
                        className="p-1 hover:bg-gray-200 rounded"
                    >
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                    </button>
                ) : (
                    <div className="w-7" />
                )}

                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <span className={`font-medium ${!item.active ? "text-gray-400" : "text-gray-900"}`}>
                            {item.label}
                        </span>
                        {!item.active && (
                            <span className="px-2 py-0.5 text-xs bg-gray-200 text-gray-600 rounded">
                                Inactive
                            </span>
                        )}
                        {item.visibilityFilter && (
                            <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded flex items-center gap-1">
                                <Eye size={10} />
                                Filtered
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-0.5">
                        {item.page ? (
                            <span className="flex items-center gap-1">
                                <FileText size={12} />
                                Page: {item.page.slug}
                            </span>
                        ) : item.externalUrl ? (
                            <span className="flex items-center gap-1">
                                <ExternalLink size={12} />
                                {item.externalUrl}
                            </span>
                        ) : item.slug ? (
                            <span>Slug: {item.slug}</span>
                        ) : (
                            <span className="text-gray-400">No link configured</span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {depth === 0 && (
                        <button
                            onClick={() => onAddChild(item.id)}
                            className="p-2 text-gray-500 hover:text-[#00A4D9] hover:bg-[#00A4D9]/10 rounded-lg transition-colors"
                            title="Add Sub-Item"
                        >
                            <Plus size={16} />
                        </button>
                    )}
                    <button
                        onClick={() => onEdit(item)}
                        className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Edit"
                    >
                        <Edit size={16} />
                    </button>
                    <button
                        onClick={() => onDelete(item.id)}
                        className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                    >
                        <Trash2 size={16} />
                    </button>
                </div>
            </div>

            {hasChildren && isExpanded && (
                <div className="border-l-2 border-[#00A4D9]/20 ml-6">
                    {item.children!.map((child) => (
                        <SortableNavItem
                            key={child.id}
                            item={child}
                            depth={depth + 1}
                            isExpanded={expandedItems.has(child.id)}
                            onToggleExpand={onToggleExpand}
                            onEdit={onEdit}
                            onDelete={onDelete}
                            onAddChild={onAddChild}
                            expandedItems={expandedItems}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function NavigationManager({ initialItems, pages }: NavigationManagerProps) {
    const [items, setItems] = useState<NavItem[]>(initialItems);
    const [editingItem, setEditingItem] = useState<NavItem | null>(null);
    const [isAddingNew, setIsAddingNew] = useState(false);
    const [parentForNew, setParentForNew] = useState<string | null>(null);
    const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(items.map(i => i.id)));
    const [isSaving, setIsSaving] = useState(false);
    const [showFilterHelp, setShowFilterHelp] = useState(false);

    const [formData, setFormData] = useState({
        label: "",
        slug: "",
        externalUrl: "",
        icon: "",
        pageId: "",
        active: true,
        visibilityFilter: "",
    });

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const toggleExpanded = useCallback((id: string) => {
        setExpandedItems(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }
            return newSet;
        });
    }, []);

    const openAddModal = (parentId: string | null = null) => {
        setParentForNew(parentId);
        setFormData({ label: "", slug: "", externalUrl: "", icon: "", pageId: "", active: true, visibilityFilter: "" });
        setIsAddingNew(true);
        setEditingItem(null);
    };

    const openEditModal = (item: NavItem) => {
        setFormData({
            label: item.label,
            slug: item.slug || "",
            externalUrl: item.externalUrl || "",
            icon: item.icon || "",
            pageId: item.page?.id || "",
            active: item.active,
            visibilityFilter: item.visibilityFilter || "",
        });
        setEditingItem(item);
        setIsAddingNew(false);
    };

    const closeModal = () => {
        setEditingItem(null);
        setIsAddingNew(false);
        setParentForNew(null);
        setShowFilterHelp(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);

        try {
            const savedItem = await saveNavigationItem({
                id: editingItem?.id,
                label: formData.label,
                slug: formData.slug || null,
                externalUrl: formData.externalUrl || null,
                icon: formData.icon || undefined,
                parentId: editingItem?.parentId ?? parentForNew,
                pageId: formData.pageId || undefined,
                active: formData.active,
                visibilityFilter: formData.visibilityFilter || null,
            });

            // Update local state
            if (editingItem) {
                // Editing existing item
                setItems(prev => updateItemInTree(prev, savedItem as NavItem));
            } else if (parentForNew) {
                // Adding child item
                setItems(prev => addChildToParent(prev, parentForNew, savedItem as NavItem));
            } else {
                // Adding new top-level item
                setItems(prev => [...prev, savedItem as NavItem]);
            }

            closeModal();
        } catch (error) {
            console.error("Failed to save navigation item:", error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this navigation item? This will also delete all sub-items.")) {
            return;
        }
        await deleteNavigationItem(id);
        setItems(prev => removeItemFromTree(prev, id));
    };

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            const oldIndex = items.findIndex(item => item.id === active.id);
            const newIndex = items.findIndex(item => item.id === over.id);

            if (oldIndex !== -1 && newIndex !== -1) {
                const newItems = arrayMove(items, oldIndex, newIndex);
                setItems(newItems);

                // Persist the new order
                const reorderData = newItems.map((item, index) => ({
                    id: item.id,
                    order: index,
                }));
                await reorderNavigationItems(reorderData);
            }
        }
    };

    // Helper functions to update state
    function updateItemInTree(items: NavItem[], updatedItem: NavItem): NavItem[] {
        return items.map(item => {
            if (item.id === updatedItem.id) {
                return { ...item, ...updatedItem };
            }
            if (item.children) {
                return { ...item, children: updateItemInTree(item.children, updatedItem) };
            }
            return item;
        });
    }

    function addChildToParent(items: NavItem[], parentId: string, newChild: NavItem): NavItem[] {
        return items.map(item => {
            if (item.id === parentId) {
                return { ...item, children: [...(item.children || []), newChild] };
            }
            if (item.children) {
                return { ...item, children: addChildToParent(item.children, parentId, newChild) };
            }
            return item;
        });
    }

    function removeItemFromTree(items: NavItem[], id: string): NavItem[] {
        return items
            .filter(item => item.id !== id)
            .map(item => ({
                ...item,
                children: item.children ? removeItemFromTree(item.children, id) : undefined,
            }));
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-gray-900">Navigation Menu</h2>
                    <p className="text-sm text-gray-500">Configure the partner portal navigation structure. Drag items to reorder.</p>
                </div>
                <button
                    onClick={() => openAddModal(null)}
                    className="flex items-center gap-2 px-4 py-2 bg-[#00A4D9] text-white rounded-lg hover:bg-[#0093c4] transition-colors font-medium"
                >
                    <Plus size={18} />
                    Add Menu Item
                </button>
            </div>

            {/* Navigation Tree */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                {items.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        <p>No navigation items configured.</p>
                        <p className="text-sm mt-1">Click &quot;Add Menu Item&quot; to create your first menu item.</p>
                    </div>
                ) : (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={items.map(item => item.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            {items.map((item) => (
                                <SortableNavItem
                                    key={item.id}
                                    item={item}
                                    depth={0}
                                    isExpanded={expandedItems.has(item.id)}
                                    onToggleExpand={toggleExpanded}
                                    onEdit={openEditModal}
                                    onDelete={handleDelete}
                                    onAddChild={openAddModal}
                                    expandedItems={expandedItems}
                                />
                            ))}
                        </SortableContext>
                    </DndContext>
                )}
            </div>

            {/* Add/Edit Modal */}
            {(isAddingNew || editingItem) && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg mx-4 p-6 max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">
                            {editingItem ? "Edit Navigation Item" : parentForNew ? "Add Sub-Item" : "Add Menu Item"}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Label *
                                </label>
                                <input
                                    type="text"
                                    value={formData.label}
                                    onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A4D9] focus:border-transparent text-gray-900"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Link To Page
                                </label>
                                <select
                                    value={formData.pageId}
                                    onChange={(e) => setFormData({ ...formData, pageId: e.target.value, slug: "", externalUrl: "" })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A4D9] focus:border-transparent text-gray-900"
                                >
                                    <option value="">-- Select a page --</option>
                                    {pages.map((page) => (
                                        <option key={page.id} value={page.id}>
                                            {page.title} (/{page.slug})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="text-center text-gray-500 text-sm">— OR —</div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Internal Slug (e.g., &quot;sales-console&quot;)
                                </label>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value, pageId: "" })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A4D9] focus:border-transparent text-gray-900"
                                    placeholder="Will link to /partner/[slug]"
                                />
                            </div>

                            <div className="text-center text-gray-500 text-sm">— OR —</div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    External URL
                                </label>
                                <input
                                    type="url"
                                    value={formData.externalUrl}
                                    onChange={(e) => setFormData({ ...formData, externalUrl: e.target.value, pageId: "", slug: "" })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A4D9] focus:border-transparent text-gray-900"
                                    placeholder="https://..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Icon (Lucide icon name)
                                </label>
                                <input
                                    type="text"
                                    value={formData.icon}
                                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A4D9] focus:border-transparent text-gray-900"
                                    placeholder="e.g., Home, ShoppingCart, BookOpen"
                                />
                            </div>

                            {/* Visibility Filter */}
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <label className="block text-sm font-medium text-gray-700">
                                        Visibility Filter
                                    </label>
                                    <button
                                        type="button"
                                        onClick={() => setShowFilterHelp(!showFilterHelp)}
                                        className="text-gray-400 hover:text-gray-600"
                                    >
                                        <HelpCircle size={14} />
                                    </button>
                                </div>
                                <input
                                    type="text"
                                    value={formData.visibilityFilter}
                                    onChange={(e) => setFormData({ ...formData, visibilityFilter: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00A4D9] focus:border-transparent font-mono text-sm text-gray-900"
                                    placeholder='e.g., tier IN ("Gold", "Platinum")'
                                />
                                {showFilterHelp && (
                                    <div className="mt-2 p-3 bg-purple-50 rounded-lg text-xs text-purple-800">
                                        <p className="font-semibold mb-2">Salesforce-style filter syntax:</p>
                                        <ul className="space-y-1 list-disc list-inside">
                                            <li><code>role == &quot;PARTNER_USER&quot;</code> - Match specific role</li>
                                            <li><code>tier IN (&quot;Gold&quot;, &quot;Platinum&quot;)</code> - Match multiple tiers</li>
                                            <li><code>region != &quot;EMEA&quot;</code> - Exclude region</li>
                                            <li><code>partnerType NOT IN (&quot;Distributor&quot;)</code> - Exclude types</li>
                                            <li><code>tier == &quot;Gold&quot; AND region == &quot;NA&quot;</code> - Combine conditions</li>
                                        </ul>
                                        <p className="mt-2 text-purple-600">Fields: <code>role</code>, <code>tier</code>, <code>region</code>, <code>partnerType</code></p>
                                    </div>
                                )}
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="active"
                                    checked={formData.active}
                                    onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                                    className="w-4 h-4 text-[#00A4D9] border-gray-300 rounded focus:ring-[#00A4D9]"
                                />
                                <label htmlFor="active" className="text-sm text-gray-700">
                                    Active (visible in navigation)
                                </label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                                    disabled={isSaving}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-4 py-2 bg-[#00A4D9] text-white rounded-lg hover:bg-[#0093c4] transition-colors font-medium disabled:opacity-50"
                                    disabled={isSaving}
                                >
                                    {isSaving ? "Saving..." : editingItem ? "Save Changes" : "Add Item"}
                                </button>
                            </div>
                        </form>

                        {editingItem && editingItem.page && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <Link
                                    href={`/admin/content/pages/${editingItem.page.slug}`}
                                    className="text-sm text-[#00A4D9] hover:underline flex items-center gap-1"
                                >
                                    <FileText size={14} />
                                    Edit Page Content →
                                </Link>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
