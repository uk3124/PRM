'use client'

import { useEffect } from 'react'
import { logClientError } from '@/app/actions/log-error'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        // Log exception to server
        logClientError(error.message, error.stack, error.digest).catch(console.error);
    }, [error])

    return (
        <div className="flex h-[calc(100vh-4rem)] flex-col items-center justify-center gap-4 text-center">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Something went wrong!</h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-md">
                We apologize for the inconvenience. An error has occurred and has been logged for our team to review.
            </p>
            <button
                onClick={
                    // Attempt to recover by trying to re-render the segment
                    () => reset()
                }
                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 transition-colors"
            >
                Try again
            </button>
        </div>
    )
}
