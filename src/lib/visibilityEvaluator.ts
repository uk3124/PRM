/**
 * Salesforce-style Visibility Filter Evaluator
 * 
 * Evaluates filter expressions against user context.
 * 
 * Supported syntax:
 * - role == "PARTNER_USER"
 * - tier IN ("Gold", "Platinum")
 * - region != "EMEA"
 * - tier NOT IN ("Bronze")
 * - role == "PARTNER_USER" AND tier IN ("Gold", "Platinum")
 * - role == "DEV_ADMIN" OR tier == "Platinum"
 * 
 * User context fields: role, tier, region, partnerType
 */

export interface UserContext {
    role?: string;
    tier?: string;
    region?: string;
    partnerType?: string;
}

type Operator = '==' | '!=' | 'IN' | 'NOT IN';

interface Condition {
    field: string;
    operator: Operator;
    values: string[];
}

/**
 * Parse a filter expression into conditions and logical operators
 */
function parseExpression(filter: string): { conditions: Condition[]; operators: ('AND' | 'OR')[] } {
    const conditions: Condition[] = [];
    const operators: ('AND' | 'OR')[] = [];

    // Split by AND/OR (case insensitive)
    const parts = filter.split(/\s+(AND|OR)\s+/i);

    for (let i = 0; i < parts.length; i++) {
        const part = parts[i].trim();

        // Check if this is a logical operator
        if (part.toUpperCase() === 'AND' || part.toUpperCase() === 'OR') {
            operators.push(part.toUpperCase() as 'AND' | 'OR');
            continue;
        }

        // Parse the condition
        const condition = parseCondition(part);
        if (condition) {
            conditions.push(condition);
        }
    }

    return { conditions, operators };
}

/**
 * Parse a single condition like: field == "value" or field IN ("v1", "v2")
 */
function parseCondition(expr: string): Condition | null {
    expr = expr.trim();

    // Match: field NOT IN ("v1", "v2", ...)
    const notInMatch = expr.match(/^(\w+)\s+NOT\s+IN\s*\(([^)]+)\)$/i);
    if (notInMatch) {
        return {
            field: notInMatch[1].toLowerCase(),
            operator: 'NOT IN',
            values: parseValueList(notInMatch[2]),
        };
    }

    // Match: field IN ("v1", "v2", ...)
    const inMatch = expr.match(/^(\w+)\s+IN\s*\(([^)]+)\)$/i);
    if (inMatch) {
        return {
            field: inMatch[1].toLowerCase(),
            operator: 'IN',
            values: parseValueList(inMatch[2]),
        };
    }

    // Match: field == "value" or field != "value"
    const eqMatch = expr.match(/^(\w+)\s*(==|!=)\s*"([^"]*)"$/);
    if (eqMatch) {
        return {
            field: eqMatch[1].toLowerCase(),
            operator: eqMatch[2] as '==' | '!=',
            values: [eqMatch[3]],
        };
    }

    return null;
}

/**
 * Parse a comma-separated value list like: "v1", "v2", "v3"
 */
function parseValueList(valuesStr: string): string[] {
    const values: string[] = [];
    const matches = valuesStr.matchAll(/"([^"]*)"/g);
    for (const match of matches) {
        values.push(match[1]);
    }
    return values;
}

/**
 * Evaluate a single condition against user context
 */
function evaluateCondition(condition: Condition, context: UserContext): boolean {
    const fieldValue = context[condition.field as keyof UserContext] || '';

    switch (condition.operator) {
        case '==':
            return fieldValue === condition.values[0];
        case '!=':
            return fieldValue !== condition.values[0];
        case 'IN':
            return condition.values.includes(fieldValue);
        case 'NOT IN':
            return !condition.values.includes(fieldValue);
        default:
            return true;
    }
}

/**
 * Evaluate a complete visibility filter expression
 * 
 * @param filter - The filter expression (e.g., 'tier IN ("Gold", "Platinum")')
 * @param context - The user context containing role, tier, region, partnerType
 * @returns true if the item should be visible, false otherwise
 */
export function evaluateVisibilityFilter(filter: string | null | undefined, context: UserContext): boolean {
    // No filter means visible to all
    if (!filter || filter.trim() === '') {
        return true;
    }

    try {
        const { conditions, operators } = parseExpression(filter);

        if (conditions.length === 0) {
            return true;
        }

        // Evaluate first condition
        let result = evaluateCondition(conditions[0], context);

        // Apply subsequent conditions with their operators
        for (let i = 1; i < conditions.length; i++) {
            const operator = operators[i - 1] || 'AND';
            const conditionResult = evaluateCondition(conditions[i], context);

            if (operator === 'AND') {
                result = result && conditionResult;
            } else {
                result = result || conditionResult;
            }
        }

        return result;
    } catch {
        // If parsing fails, default to visible
        console.error('Failed to parse visibility filter:', filter);
        return true;
    }
}

/**
 * Validate a visibility filter expression syntax
 * Returns null if valid, or an error message if invalid
 */
export function validateVisibilityFilter(filter: string): string | null {
    if (!filter || filter.trim() === '') {
        return null;
    }

    try {
        const { conditions } = parseExpression(filter);

        if (conditions.length === 0) {
            return 'Invalid filter syntax. Expected format: field == "value" or field IN ("v1", "v2")';
        }

        const validFields = ['role', 'tier', 'region', 'partnertype'];
        for (const condition of conditions) {
            if (!validFields.includes(condition.field)) {
                return `Unknown field "${condition.field}". Valid fields: role, tier, region, partnerType`;
            }
        }

        return null;
    } catch {
        return 'Invalid filter syntax';
    }
}
