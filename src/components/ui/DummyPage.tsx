import { Construction } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

interface DummyPageProps {
    title: string;
    description: string;
}

export default function DummyPage({ title, description }: DummyPageProps) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-white rounded-[32px] shadow-sm border border-gray-100">
            <div className="w-24 h-24 bg-cyan-50 rounded-full flex items-center justify-center mb-6">
                <Construction className="w-12 h-12 text-[#00BDD5]" />
            </div>
            <h1 className="text-4xl font-bold text-[#040E15] mb-4">{title}</h1>
            <p className="text-xl text-gray-500 max-w-lg mb-8">{description}</p>
            <Link href="/partner/dashboard">
                <Button>Return to Dashboard</Button>
            </Link>
        </div>
    );
}
