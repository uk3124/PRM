"use strict";
import { User, Bot, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ChatMessageProps {
    role: "user" | "assistant" | "system";
    content: string;
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
    const isUser = role === "user";

    // Custom renderer for markdown links to ensure they open in new tab and look styled
    const components = {
        a: ({ node, ...props }: any) => (
            <a {...props} className="text-[#00BDD5] hover:underline font-medium" target="_blank" rel="noopener noreferrer" />
        ),
        p: ({ node, ...props }: any) => (
            <p {...props} className="mb-2 last:mb-0" />
        ),
        ul: ({ node, ...props }: any) => (
            <ul {...props} className="list-disc pl-4 mb-2" />
        ),
        ol: ({ node, ...props }: any) => (
            <ol {...props} className="list-decimal pl-4 mb-2" />
        ),
        li: ({ node, ...props }: any) => (
            <li {...props} className="mb-1" />
        ),
        strong: ({ node, ...props }: any) => (
            <span {...props} className="font-bold text-inherit" />
        ),
    };

    return (
        <div className={cn(
            "flex w-full gap-3 p-2 animate-in fade-in slide-in-from-bottom-2 duration-300",
            isUser ? "flex-row-reverse" : "flex-row"
        )}>
            <div className={cn(
                "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border shadow-sm",
                isUser
                    ? "bg-[#00BDD5] text-[#040E15] border-[#00BDD5]"
                    : "bg-[#040E15] text-[#00BDD5] border-[#040E15]"
            )}>
                {isUser ? <User size={16} /> : <Sparkles size={16} />}
            </div>
            <div className={cn(
                "flex flex-col gap-1 min-w-0 max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-sm",
                isUser
                    ? "bg-[#00BDD5] text-[#040E15] rounded-tr-none"
                    : "bg-white border border-zinc-100 text-zinc-800 rounded-tl-none"
            )}>
                <div className={`leading-relaxed break-words ${isUser ? '' : ''}`}>
                    {/* If it's a simple string with no markdown, ReactMarkdown handles it fine, but we need to ensure styling is applied */}
                    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
                        {content}
                    </ReactMarkdown>
                </div>
            </div>
        </div>
    );
}
