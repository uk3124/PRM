"use client";
import { useState } from "react";
import { MessageCircle } from "lucide-react";
import ChatWindow from "./ChatWindow";

export default function ChatWidget({ userName }: { userName?: string }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#00BDD5] text-[#040E15] shadow-[0_0_20px_rgba(0,189,213,0.3)] transition-all hover:scale-110 hover:shadow-[0_0_30px_rgba(0,189,213,0.5)] active:scale-95 duration-300"
            >
                <MessageCircle size={28} className="fill-current" />
            </button>
            <ChatWindow isOpen={isOpen} onClose={() => setIsOpen(false)} userName={userName} />
        </>
    );
}
