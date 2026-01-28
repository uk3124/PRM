import { prisma as db } from "@/lib/db";

export type LogSeverity = "INFO" | "WARN" | "ERROR" | "FAULT";

interface LogContext {
    [key: string]: any;
}

interface LogOptions {
    userId?: string;
    context?: LogContext;
    error?: unknown;
}

class Logger {
    private async logToDb(severity: LogSeverity, message: string, options: LogOptions = {}) {
        const { userId, context, error } = options;

        let stack: string | undefined;
        let finalMessage = message;

        if (error) {
            if (error instanceof Error) {
                stack = error.stack;
                finalMessage = `${message}: ${error.message}`;
            } else {
                stack = String(error);
                finalMessage = `${message}: ${String(error)}`;
            }
        }

        const serializedContext = context ? JSON.stringify(context) : undefined;

        try {
            await db.errorLog.create({
                data: {
                    message: finalMessage,
                    severity,
                    context: serializedContext,
                    userId,
                    stack,
                },
            });
        } catch (dbError) {
            // Fallback to console if DB logging fails
            console.error("Failed to log to database:", dbError);
        }
    }

    async info(message: string, options?: LogOptions) {
        console.log(`[INFO] ${message}`, options?.context || "");
        // Default: Do not log INFO to DB to prevent noise, unless specifically needed.
        // If "Comprehensive" includes INFO, we can uncomment below.
        // For now, keeping DB logging for Warn/Error to manage size.
    }

    async warn(message: string, options?: LogOptions) {
        console.warn(`[WARN] ${message}`, options?.context || "");
        await this.logToDb("WARN", message, options);
    }

    async error(message: string, options?: LogOptions) {
        console.error(`[ERROR] ${message}`, options?.error || "", options?.context || "");
        await this.logToDb("ERROR", message, options);
    }

    async fault(message: string, options?: LogOptions) {
        console.error(`[FAULT] ${message}`, options?.error || "", options?.context || "");
        await this.logToDb("FAULT", message, options);
    }
}

export const logger = new Logger();
