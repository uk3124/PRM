"use client";
import { useState, useRef, useEffect } from "react";
import { Send, X, Loader2, Sparkles } from "lucide-react";
import ChatMessage from "./ChatMessage";

interface Message {
    role: "user" | "assistant" | "system";
    content: string;
}

interface ChatWindowProps {
    isOpen: boolean;
    onClose: () => void;
    userName?: string;
}

export default function ChatWindow({ isOpen, onClose, userName = "Partner" }: ChatWindowProps) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isLoading, isOpen]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = { role: "user" as const, content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: [...messages, userMessage] }),
            });

            if (!response.ok) throw new Error("Failed to fetch");
            if (!response.body) throw new Error("No body");

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let assistantMessage = "";

            setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                assistantMessage += chunk;

                setMessages((prev) => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content = assistantMessage;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I'm having trouble connecting to my brain. Is the local Ollama service running?" }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-24 right-6 z-50 flex h-[600px] w-[400px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl animate-in slide-in-from-bottom-5 fade-in duration-300 font-sans">
            {/* Header */}
            <div className="flex items-center justify-between bg-[#040E15] px-4 py-4 relative overflow-hidden">
                {/* Decorative gradient line */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#FFE000] via-[#00D98E] to-[#00BDD5]"></div>

                <div className="flex items-center gap-3 z-10">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00BDD5]/10 border border-[#00BDD5]">
                        <Sparkles size={18} className="text-[#00BDD5]" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-lg leading-tight">Partner Assistant</h3>
                        <p className="text-[#00BDD5] text-xs font-medium">Powered by Infoblox AI</p>
                    </div>
                </div>
                <button onClick={onClose} className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors z-10">
                    <X size={20} />
                </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 bg-zinc-50" ref={scrollRef}>
                {messages.length === 0 && (
                    <div className="flex h-full flex-col items-center justify-center p-8 text-center text-zinc-500">
                        <div className="h-16 w-16 bg-[#00BDD5]/10 rounded-full flex items-center justify-center mb-4">
                            <Sparkles size={32} className="text-[#00BDD5]" />
                        </div>
                        <h4 className="font-semibold text-zinc-800 mb-2">Hello {userName}!</h4>
                        <p className="text-sm">I can help you check your <strong>Pipeline</strong>, find <strong>Deals</strong>, or <strong>Navigate</strong> the portal.</p>
                    </div>
                )}
                {messages.map((msg, idx) => (
                    <ChatMessage key={idx} role={msg.role} content={msg.content} />
                ))}
                {isLoading && messages[messages.length - 1]?.role !== 'assistant' && (
                    <div className="flex w-full gap-3 p-4 flex-row">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white text-zinc-400 border-zinc-200">
                            <Loader2 size={16} className="animate-spin" />
                        </div>
                        <div className="flex items-center">
                            <span className="text-xs text-zinc-400 animate-pulse">Thinking...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="border-t bg-white p-4">
                <div className="relative">
                    <input
                        className="w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 pr-12 text-sm focus:border-[#00BDD5] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#00BDD5] transition-all"
                        placeholder="Ask anything..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={isLoading || !input.trim()}
                        className="absolute right-2 top-2 bottom-2 flex w-10 items-center justify-center rounded-lg text-[#00BDD5] hover:bg-[#00BDD5]/10 disabled:opacity-50 disabled:hover:bg-transparent transition-colors"
                    >
                        <Send size={18} />
                    </button>
                </div>
                <div className="mt-2 text-center">
                    <p className="text-[10px] text-zinc-400">AI can make mistakes. Please verify critical information.</p>
                </div>
            </form>
        </div>
    );
}
