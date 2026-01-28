import { prisma } from "@/lib/db";
import { Prisma } from "@prisma/client";

export type ReportType = "TABLE" | "CHART" | "BIG_NUMBER";

export interface QueryConfig {
    model: "User" | "Deal" | "FormSubmission" | "PartnerProfile";
    fields: string[]; // Fields to select
    filters?: Record<string, any>; // Simple key-value filters for now
    groupBy?: string;
    aggregate?: "count" | "sum" | "avg";
    aggregateField?: string;
    sortBy?: string;
    sortOrder?: "asc" | "desc";
    limit?: number;
}

export async function executeReportQuery(config: QueryConfig) {
    const { model, fields, filters, groupBy, aggregate, aggregateField, sortBy, sortOrder, limit } = config;

    // Basic validation to prevent arbitrary code execution or access to sensitive tables
    const allowedModels = ["User", "Deal", "FormSubmission", "PartnerProfile"];
    if (!allowedModels.includes(model)) {
        throw new Error(`Model ${model} is not allowed for reporting.`);
    }

    // @ts-ignore - Dynamic access to prisma models
    const prismaModel = prisma[model.toLowerCase() as keyof typeof prisma];

    if (!prismaModel) {
        throw new Error(`Model ${model} not found.`);
    }

    try {
        // 1. Aggregation Query
        if (groupBy && aggregate) {
            if (aggregate === "count") {
                // Group by and count
                // @ts-ignore
                const result = await prismaModel.groupBy({
                    by: [groupBy],
                    _count: {
                        [aggregateField || "_all"]: true
                    },
                    where: filters,
                    orderBy: sortBy ? { [sortBy]: sortOrder || "desc" } : undefined,
                    take: limit || 100
                });
                return result;
            } else if (aggregate === "sum" || aggregate === "avg") {
                // @ts-ignore
                const result = await prismaModel.groupBy({
                    by: [groupBy],
                    [`_${aggregate}`]: {
                        [aggregateField!]: true
                    },
                    where: filters,
                    orderBy: sortBy ? { [sortBy]: sortOrder || "desc" } : undefined,
                    take: limit || 100
                });
                return result;
            }
        }

        // 2. Simple Select Query
        const select: Record<string, boolean> = {};
        fields.forEach((f) => (select[f] = true));

        // @ts-ignore
        const data = await prismaModel.findMany({
            where: filters,
            select: Object.keys(select).length > 0 ? select : undefined,
            orderBy: sortBy ? { [sortBy]: sortOrder || "desc" } : undefined,
            take: limit || 100,
        });

        return data;

    } catch (error) {
        console.error("Failed to execute report query:", error);
        throw new Error("Failed to execute report query");
    }
}
