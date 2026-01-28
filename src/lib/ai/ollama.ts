export interface OllamaResponse {
    model: string;
    created_at: string;
    response: string;
    done: boolean;
    context?: number[];
    total_duration?: number;
    load_duration?: number;
    prompt_eval_count?: number;
    prompt_eval_duration?: number;
    eval_count?: number;
    eval_duration?: number;
}

export interface OllamaChatResponse {
    model: string;
    created_at: string;
    message: {
        role: string;
        content: string;
        images?: string[];
    };
    done: boolean;
}

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const DEFAULT_MODEL = process.env.OLLAMA_MODEL || 'llama3';

export class OllamaClient {
    private baseUrl: string;
    private model: string;

    constructor(baseUrl?: string, model?: string) {
        this.baseUrl = baseUrl || OLLAMA_BASE_URL;
        this.model = model || DEFAULT_MODEL;
    }

    async generate(prompt: string, systemPrompt?: string): Promise<string> {
        const body = {
            model: this.model,
            prompt,
            system: systemPrompt,
            stream: false,
        };

        try {
            const response = await fetch(`${this.baseUrl}/api/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.statusText}`);
            }

            const data = await response.json() as OllamaResponse;
            return data.response;
        } catch (error) {
            console.error('Failed to generate response from Ollama:', error);
            throw error;
        }
    }

    async chat(messages: { role: string; content: string }[]): Promise<string> {
        const body = {
            model: this.model,
            messages,
            stream: false,
        };

        try {
            const response = await fetch(`${this.baseUrl}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.statusText}`);
            }

            const data = await response.json() as OllamaChatResponse;
            return data.message.content;
        } catch (error) {
            console.error('Failed to chat with Ollama:', error);
            throw error;
        }
    }

    async chatStream(messages: { role: string; content: string }[], onChunk: (chunk: string) => void): Promise<void> {
        const body = {
            model: this.model,
            messages,
            stream: true,
        };

        try {
            const response = await fetch(`${this.baseUrl}/api/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!response.ok || !response.body) {
                throw new Error(`Ollama API error: ${response.statusText}`);
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;

                const chunk = decoder.decode(value, { stream: true });
                // Ollama sends JSON objects, sometimes multiple in one chunk
                const lines = chunk.split('\n').filter(line => line.trim() !== '');

                for (const line of lines) {
                    try {
                        const json = JSON.parse(line);
                        if (json.message && json.message.content) {
                            onChunk(json.message.content);
                        }
                        if (json.done) {
                            return;
                        }
                    } catch (e) {
                        console.warn('Error parsing JSON chunk from Ollama:', e);
                    }
                }
            }
        } catch (error) {
            console.error('Failed to stream chat from Ollama:', error);
            throw error;
        }
    }

    async embeddings(prompt: string): Promise<number[]> {
        const body = {
            model: this.model,
            prompt,
        };

        try {
            const response = await fetch(`${this.baseUrl}/api/embeddings`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                throw new Error(`Ollama API error: ${response.statusText}`);
            }

            const data = await response.json() as { embedding: number[] };
            return data.embedding;
        } catch (error) {
            console.error('Failed to generate embeddings from Ollama:', error);
            throw error;
        }
    }
}
