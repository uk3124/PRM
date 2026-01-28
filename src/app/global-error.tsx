'use client'

import { useEffect } from 'react'
import { logClientError } from '@/app/actions/log-error'

export default function GlobalError({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        logClientError(error.message, error.stack, error.digest).catch(console.error);
    }, [error])

    return (
        <html>
            <body>
                <div className="flex h-screen flex-col items-center justify-center gap-4 text-center">
                    <h2 className="text-2xl font-bold">Something went wrong!</h2>
                    <p className="text-gray-500">A critical error occurred.</p>
                    <button
                        onClick={() => reset()}
                        className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Try again
                    </button>
                </div>
            </body>
        </html>
    )
}
