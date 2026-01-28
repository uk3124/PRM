import { OllamaClient } from "./ollama";

export type IntentType = "FAQ" | "DATA_QUERY" | "NAVIGATION" | "GREETING" | "UNKNOWN" | "ACTION";

export const classifyIntent = async (query: string, history: any[]): Promise<IntentType> => {
    const ollama = new OllamaClient();

    const systemPrompt = `You are an intent classifier. Categorize the user's query into one of the following:
  - FAQ: General questions about how to do things, policies, or info.
  - DATA_QUERY: Questions asking for specific user data like "my deals", "pipeline value", "status of deal", "partner level".
  - NAVIGATION: Requests to go to a specific page.
  - ACTION: Requests to create, update, or delete data.
  - GREETING: Hello, hi, etc.
  - UNKNOWN: Anything else.
  
  Return ONLY the category name. Do not explain.`;

    // Use history to give context if needed, but simple classification usually works on just the last query
    const response = await ollama.generate(query, systemPrompt);
    const cleanResponse = response.trim().toUpperCase().split('\n')[0].replace(/[^A-Z_]/g, '') as IntentType;

    const validIntents = ["FAQ", "DATA_QUERY", "NAVIGATION", "GREETING", "UNKNOWN", "ACTION"];
    if (validIntents.includes(cleanResponse)) {
        return cleanResponse;
    }
    return "UNKNOWN";
};
