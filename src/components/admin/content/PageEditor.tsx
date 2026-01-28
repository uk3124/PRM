"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExtension from "@tiptap/extension-link";
import ImageExtension from "@tiptap/extension-image";
import {
    Bold,
    Italic,
    List,
    ListOrdered,
    Heading1,
    Heading2,
    Link as LinkIcon,
    Image as ImageIcon,
    Quote,
    Undo,
    Redo,
    Code,
    Loader2,
} from "lucide-react";
import { useState, useEffect } from "react";
import { savePage } from "@/app/actions/content";
import { useRouter } from "next/navigation";

interface PageEditorProps {
    initialData?: {
        id?: string;
        title: string;
        slug: string;
        content: string;
        published: boolean;
        targetRoles?: string | null;
        targetPartners?: string | null;
    };
}

const ROLES = [
    { value: "DEV_ADMIN", label: "Dev Admin" },
    { value: "BUSINESS_ADMIN", label: "Business Admin" },
    { value: "PARTNER_USER", label: "Partner User" },
];

const PARTNER_TYPES = [
    { value: "Reseller", label: "Reseller" },
    { value: "Distributor", label: "Distributor" },
    { value: "Managed Service Provider", label: "MSP" },
    { value: "Technology Partner", label: "Tech Partner" },
];

const MenuBar = ({ editor }: { editor: any }) => {
    if (!editor) {
        return null;
    }

    const addImage = () => {
        const url = window.prompt("URL");
        if (url) {
            editor.chain().focus().setImage({ src: url }).run();
        }
    };

    const setLink = () => {
        const previousUrl = editor.getAttributes("link").href;
        const url = window.prompt("URL", previousUrl);

        // cancelled
        if (url === null) {
            return;
        }

        // empty
        if (url === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
        }

        // update
        editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    };

    return (
        <div className="flex flex-wrap gap-2 p-2 bg-gray-900 border-b border-gray-700 rounded-t-lg">
            <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                disabled={!editor.can().chain().focus().toggleBold().run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("bold") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Bold"
            >
                <Bold size={18} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                disabled={!editor.can().chain().focus().toggleItalic().run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("italic") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Italic"
            >
                <Italic size={18} />
            </button>

            <div className="w-px h-6 bg-gray-700 mx-1 self-center" />

            <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("heading", { level: 1 })
                    ? "bg-gray-700 text-[#00A4D9]"
                    : "text-gray-400"
                    }`}
                title="Heading 1"
            >
                <Heading1 size={18} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("heading", { level: 2 })
                    ? "bg-gray-700 text-[#00A4D9]"
                    : "text-gray-400"
                    }`}
                title="Heading 2"
            >
                <Heading2 size={18} />
            </button>

            <div className="w-px h-6 bg-gray-700 mx-1 self-center" />

            <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("bulletList") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Bullet List"
            >
                <List size={18} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleOrderedList().run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("orderedList") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Ordered List"
            >
                <ListOrdered size={18} />
            </button>

            <div className="w-px h-6 bg-gray-700 mx-1 self-center" />

            <button
                onClick={setLink}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("link") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Link"
            >
                <LinkIcon size={18} />
            </button>
            <button
                onClick={addImage}
                className="p-2 rounded hover:bg-gray-700 text-gray-400"
                title="Image"
            >
                <ImageIcon size={18} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleBlockquote().run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("blockquote") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Blockquote"
            >
                <Quote size={18} />
            </button>
            <button
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                className={`p-2 rounded hover:bg-gray-700 ${editor.isActive("codeBlock") ? "bg-gray-700 text-[#00A4D9]" : "text-gray-400"
                    }`}
                title="Code Block"
            >
                <Code size={18} />
            </button>

            <div className="flex-1" />

            <button
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().chain().focus().undo().run()}
                className="p-2 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50"
                title="Undo"
            >
                <Undo size={18} />
            </button>
            <button
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().chain().focus().redo().run()}
                className="p-2 rounded hover:bg-gray-700 text-gray-400 disabled:opacity-50"
                title="Redo"
            >
                <Redo size={18} />
            </button>
        </div>
    );
};

// --- Selection Modal ---
import { getWidgets, getBanners } from "@/app/actions/content";

function SelectionModal({
    isOpen,
    onClose,
    onSelect,
    type
}: {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (id: string, title: string) => void;
    type: 'widget' | 'banner';
}) {
    const [items, setItems] = useState<{ id: string; title: string; imageUrl?: string }[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) return;

        const fetchItems = async () => {
            setIsLoading(true);
            try {
                if (type === 'widget') {
                    const widgets = await getWidgets();
                    setItems(widgets.map(w => ({ id: w.id, title: w.title, imageUrl: w.imageUrl || undefined })));
                } else {
                    const banners = await getBanners();
                    setItems(banners.map(b => ({ id: b.id, title: b.title, imageUrl: b.imageUrl })));
                }
            } catch (error) {
                console.error("Failed to fetch items", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchItems();
    }, [isOpen, type]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-[#0B161E] border border-gray-700 rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[80vh]">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white uppercase">
                        Select {type} to Insert
                    </h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {isLoading ? (
                        <div className="text-center py-8 text-gray-400">Loading...</div>
                    ) : items.length === 0 ? (
                        <div className="text-center py-8 text-gray-400">No items found.</div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {items.map(item => (
                                <button
                                    key={item.id}
                                    onClick={() => onSelect(item.id, item.title)}
                                    className="flex items-center gap-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-700 border border-gray-700/50 hover:border-[#00A4D9] transition-all text-left group"
                                >
                                    {item.imageUrl && (
                                        <div className="w-10 h-10 rounded bg-gray-900 flex-shrink-0 overflow-hidden relative">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img src={item.imageUrl} alt="" className="object-cover w-full h-full" />
                                        </div>
                                    )}
                                    <span className="font-medium text-gray-300 group-hover:text-white truncate">
                                        {item.title}
                                    </span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function PageEditor({ initialData }: PageEditorProps) {
    const router = useRouter();
    const [isSaving, setIsSaving] = useState(false);
    const [formData, setFormData] = useState({
        title: initialData?.title || "",
        slug: initialData?.slug || "",
        published: initialData?.published ?? false,
        targetRoles: initialData?.targetRoles ? initialData.targetRoles.split(",") : [] as string[],
        targetPartners: initialData?.targetPartners ? initialData.targetPartners.split(",") : [] as string[],
    });

    // Content Embedding State
    const [modalOpen, setModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'widget' | 'banner'>('widget');

    const editor = useEditor({
        extensions: [
            StarterKit,
            LinkExtension.configure({
                openOnClick: false,
            }),
            ImageExtension,
        ],
        content: initialData?.content || "",
        editorProps: {
            attributes: {
                class:
                    "prose prose-invert max-w-none p-4 min-h-[400px] focus:outline-none",
            },
        },
        immediatelyRender: false,
    });

    const openModal = (type: 'widget' | 'banner') => {
        setModalType(type);
        setModalOpen(true);
    };

    const handleInsert = (id: string, title: string) => {
        if (editor) {
            const shortcode = `[${modalType}:${id}]`;
            // Insert block
            editor.chain().focus().insertContent(`<p>${shortcode}</p>`).run();
        }
        setModalOpen(false);
    };

    useEffect(() => {
        // Auto-generate slug from title if slug is empty and not editing existing page
        if (!initialData?.id && formData.title && !formData.slug) {
            setFormData(prev => ({
                ...prev,
                slug: prev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
            }))
        }
    }, [formData.title, initialData?.id, formData.slug]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editor) return;

        setIsSaving(true);
        try {
            await savePage({
                id: initialData?.id,
                title: formData.title,
                slug: formData.slug,
                content: editor.getHTML(),
                published: formData.published,
                targetRoles: formData.targetRoles.length > 0 ? formData.targetRoles.join(",") : undefined,
                targetPartners: formData.targetPartners.length > 0 ? formData.targetPartners.join(",") : undefined,
            });
            router.push("/admin/content");
            router.refresh(); // Ensure list is updated
        } catch (error) {
            console.error("Failed to save page", error);
            alert("Failed to save page");
        } finally {
            setIsSaving(false);
        }
    };

    const toggleRole = (role: string) => {
        setFormData(prev => ({
            ...prev,
            targetRoles: prev.targetRoles.includes(role)
                ? prev.targetRoles.filter(r => r !== role)
                : [...prev.targetRoles, role]
        }));
    };

    const togglePartnerType = (type: string) => {
        setFormData(prev => ({
            ...prev,
            targetPartners: prev.targetPartners.includes(type)
                ? prev.targetPartners.filter(t => t !== type)
                : [...prev.targetPartners, type]
        }));
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-white">
                    {initialData?.id ? "Edit Page" : "New Page"}
                </h2>
                <div className="flex gap-4">
                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => openModal('widget')}
                            className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm border border-gray-700 flex items-center gap-2"
                        >
                            + Widget
                        </button>
                        <button
                            type="button"
                            onClick={() => openModal('banner')}
                            className="px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-sm border border-gray-700 flex items-center gap-2"
                        >
                            + Banner
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-4 py-2 text-gray-400 hover:text-white transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={isSaving}
                        className="flex items-center gap-2 px-6 py-2 bg-[#00A4D9] hover:bg-[#008cb9] text-white rounded-lg transition-colors font-medium disabled:opacity-50"
                    >
                        {isSaving && <Loader2 size={16} className="animate-spin" />}
                        Save Page
                    </button>
                </div>
            </div>

            <SelectionModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                onSelect={handleInsert}
                type={modalType}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-4">
                    <div className="bg-[#0B161E] border border-gray-700 rounded-xl shadow-lg flex flex-col min-h-[500px]">
                        <MenuBar editor={editor} />
                        <div className="flex-1 bg-gray-800/50 rounded-b-xl">
                            <EditorContent editor={editor} />
                        </div>
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="bg-[#0B161E] border border-gray-700 rounded-xl shadow-lg p-4 space-y-5">
                        <h3 className="font-semibold text-white border-b border-gray-700 pb-2">Page Properties</h3>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Title <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="text"
                                required
                                value={formData.title}
                                onChange={(e) =>
                                    setFormData({ ...formData, title: e.target.value })
                                }
                                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-[#00A4D9]"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">
                                Slug <span className="text-red-400">*</span>
                            </label>
                            <div className="flex items-center bg-gray-800 border border-gray-700 rounded-lg px-3">
                                <span className="text-gray-500 text-sm select-none">/</span>
                                <input
                                    type="text"
                                    required
                                    value={formData.slug}
                                    onChange={(e) =>
                                        setFormData({ ...formData, slug: e.target.value })
                                    }
                                    className="w-full bg-transparent border-none focus:ring-0 text-white px-1 py-2 focus:outline-none"
                                />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                                URL-friendly name (e.g., terms-of-service)
                            </p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-2">
                                Visibility Filters
                            </label>

                            <div className="space-y-2 mb-4">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">By Role</span>
                                <div className="space-y-1">
                                    {ROLES.map((role) => (
                                        <label key={role.value} className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={formData.targetRoles.includes(role.value)}
                                                onChange={() => toggleRole(role.value)}
                                                className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-[#00A4D9] focus:ring-[#00A4D9]"
                                            />
                                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{role.label}</span>
                                        </label>
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 italic">Select none to allow all roles.</p>
                            </div>

                            <div className="space-y-2">
                                <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">By Partner Type</span>
                                <div className="space-y-1">
                                    {PARTNER_TYPES.map((type) => (
                                        <label key={type.value} className="flex items-center gap-2 cursor-pointer group">
                                            <input
                                                type="checkbox"
                                                checked={formData.targetPartners.includes(type.value)}
                                                onChange={() => togglePartnerType(type.value)}
                                                className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-[#00A4D9] focus:ring-[#00A4D9]"
                                            />
                                            <span className="text-sm text-gray-300 group-hover:text-white transition-colors">{type.label}</span>
                                        </label>
                                    ))}
                                </div>
                                <p className="text-xs text-gray-500 italic">Select none to allow all types.</p>
                            </div>
                        </div>

                        <div className="pt-2 border-t border-gray-700">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.published}
                                    onChange={(e) => setFormData({ ...formData, published: e.target.checked })}
                                    className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-[#00A4D9] focus:ring-[#00A4D9]"
                                />
                                <span className="text-sm font-medium text-white">
                                    Published
                                </span>
                            </label>
                            <p className="text-xs text-gray-500 mt-1 ml-6">
                                Published pages are visible on the portal.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
