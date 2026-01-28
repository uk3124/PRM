import Link from "next/link";

interface QuickAction {
    id: string;
    title: string;
    icon?: string;
    linkUrl: string;
    bgColor: string;
}

interface QuickActionsProps {
    actions: QuickAction[];
}

export default function QuickActions({ actions }: QuickActionsProps) {
    if (actions.length === 0) {
        return null;
    }

    return (
        <div className="container mx-auto px-4 -mt-8 relative z-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {actions.map((action) => (
                    <Link
                        key={action.id}
                        href={action.linkUrl}
                        className={`
                            ${action.bgColor === 'primary' ? 'button-pill-primary' :
                                action.bgColor === 'secondary' ? 'button-pill-secondary' :
                                    'button-pill-outline'}
                            block text-center
                        `}
                    >
                        <div className="flex items-center justify-center gap-3">
                            {action.icon && (
                                <span className="text-2xl">{action.icon}</span>
                            )}
                            <span>
                                {action.title}
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
