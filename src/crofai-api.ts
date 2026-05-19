import {
  CrofUsageResponse,
  CrofModelsResponse,
  CrofChatResponse,
  CrofChatRequest,
} from "./types";

export interface CrofAIPreferences {
  apiKey: string;
  defaultModel: string;
}

export class CrofAIClient {
  private apiKey: string;
  private baseUrl: string = "https://crof.ai/v1";

  constructor(preferences: CrofAIPreferences) {
    this.apiKey = preferences.apiKey;
  }

  private getAuthHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey}`,
    };
  }

  // Fetch usage from /usage_api/
  async fetchUsage(): Promise<CrofUsageResponse> {
    const response = await fetch(`${this.baseUrl}/usage_api/`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Invalid API key");
      }
      throw new Error(`Failed to fetch usage: ${response.statusText}`);
    }

    return response.json();
  }

  // Fetch models list from /v1/models
  async fetchModels(): Promise<CrofModelsResponse> {
    const response = await fetch(`${this.baseUrl}/models`, {
      method: "GET",
      headers: this.getAuthHeaders(),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch models: ${response.statusText}`);
    }

    return response.json();
  }

  // Fetch chat completion
  async fetchChatCompletion(data: CrofChatRequest): Promise<CrofChatResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(),
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Invalid API key");
      }
      throw new Error(`Failed to fetch chat: ${response.statusText}`);
    }

    return response.json();
  }

  // Fetch chat streaming
  async *fetchChatStream(
    data: CrofChatRequest,
  ): AsyncIterable<CrofChatResponse> {
    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        ...this.getAuthHeaders(),
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch chat stream: ${response.statusText}`);
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let accumulated = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      accumulated += decoder.decode(value, { stream: true });

      // Split into SSE events
      const events = accumulated.split("\n\n");
      accumulated = events.pop() ?? "";

      for (const event of events) {
        try {
          const lines = event.split("\n");
          let dataLine = "";
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              dataLine = line.slice(6);
            } else if (line.trim() === "" || line.startsWith("data:")) {
              break;
            }
          }

          if (dataLine) {
            const json = JSON.parse(dataLine);
            yield json as CrofChatResponse;
          }
        } catch {
          // Ignore malformed events
        }
      }
    }
  }

  // Get the usage limit (usable_requests)
  getUsageLimit(): Promise<number | null> {
    return this.fetchUsage()
      .then((usage) => {
        return usage.usable_requests ?? null;
      })
      .catch(() => null);
  }
}
