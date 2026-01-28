'use server'

import { logger } from "@/lib/logger";

export async function logClientError(error: string, stack?: string, digest?: string) {
    await logger.error("Client Side Error", {
        error: { message: error, stack, digest },
        context: { source: "client-error-boundary" }
    });
}
