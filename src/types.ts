// CrofAI Usage API Response
export interface CrofUsageResponse {
  credits: number;
  requests_plan: number;
  usable_requests: number | null;
}

// CrofAI Models API Response
export interface CrofModel {
  context_length: number;
  created: number;
  custom_reasoning: boolean;
  id: string;
  max_completion_tokens: number;
  name: string;
  pricing: {
    cache_prompt: string;
    completion: string;
    prompt: string;
  };
  quantization: string;
  reasoning_effort: boolean;
  speed: number;
  sub_req_cost?: number;
}

export interface CrofModelsResponse {
  data: CrofModel[];
}

// CrofAI Chat API Response (OpenAI-compatible)
export interface CrofChatResponse {
  id: string;
  choices: Array<{
    finish_reason: string;
    message: {
      content: string;
      role: string;
    };
    index: number;
  }>;
  created: number;
  model: string;
  object: string;
  usage: {
    completion_tokens: number;
    prompt_tokens: number;
    total_tokens: number;
  };
}

// CrofAI Chat Completion Request
export interface CrofChatRequest {
  model: string;
  messages: Array<{
    role: "system" | "user" | "assistant";
    content:
      | string
      | {
          type: "text" | "image_url";
          text?: string;
          image_url?: { url: string };
        };
  }>;
  max_tokens?: number;
  temperature?: number;
  top_p?: number;
  stream?: boolean;
  tools?: Array<{
    type: "function";
    function: {
      name: string;
      description: string;
      parameters: {
        type: string;
        properties: Record<string, unknown>;
        required: string[];
        additionalProperties: boolean;
      };
      strict: boolean;
    };
  }>;
  reasoning_effort?: "low" | "medium" | "high" | "none";
  response_format?: {
    type: "json_schema";
    json_schema: {
      name: string;
      strict: boolean;
      schema: unknown;
    };
  };
  repetition_penalty?: number;
}

// Helper functions
function safeParseFloat(str: string): number | null {
  const n = parseFloat(str);
  return isNaN(n) ? null : n;
}

function safeParseInt(str: string): number | null {
  const n = parseInt(str, 10);
  return isNaN(n) ? null : n;
}

// Format usage percentage
export function formatUsagePercentage(
  used: number | null,
  limit: number | null,
): string {
  if (used === null || limit === null || limit <= 0) return "--";
  return `${Math.round((used / limit) * 100)}%`;
}

// Get usage color based on percentage
export function getUsageColor(
  used: number | null,
  limit: number | null,
): "green" | "yellow" | "orange" | "red" {
  if (used === null || limit === null || limit <= 0) return "green";
  const pct = used / limit;
  if (pct >= 0.9) return "red";
  if (pct >= 0.7) return "orange";
  if (pct >= 0.5) return "yellow";
  return "green";
}

// Format reset time for day reset at 13:00 GMT+8 (no API call needed)
export function formatResetTime(): string {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const resetTime = new Date(tomorrow);
  resetTime.setHours(5, 0, 0, 0); // 13:00 GMT+8 = 5:00 local time

  // Check if reset is today
  const isResetToday = now.getTime() < resetTime.getTime();

  if (isResetToday) {
    const diffMs = resetTime.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMins = Math.floor((diffMs % 3600000) / 60000);
    if (diffMins < 1) return "resets today at 1 PM (GMT+8)";
    return `resets in ${diffHours}h ${diffMins}m`;
  } else {
    const diffMs = resetTime.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    const diffMins = Math.floor((diffMs % 3600000) / 60000);
    if (diffHours >= 24) {
      const days = Math.floor(diffHours / 24);
      const remHours = diffHours % 24;
      const remMins = diffMins % 60;
      return `resets in ${days}d ${remHours}h ${remMins}m`;
    }
    if (diffMins < 60) return `resets in ${diffMins}m`;
    return `resets in ${diffHours}h ${diffMins}m`;
  }
}

// Format model pricing
export function formatPricing(pricing: {
  completion: string;
  prompt: string;
  cache_prompt?: string;
}): string {
  try {
    const completion = safeParseFloat(pricing.completion)?.toFixed(6) || "0.000000";
    const prompt = safeParseFloat(pricing.prompt)?.toFixed(6) || "0.000000";
    const cache = pricing.cache_prompt
      ? safeParseFloat(pricing.cache_prompt)?.toFixed(6) || "0.000000"
      : "0.000000";
    return `$${prompt} / ${completion} / ${cache} (cache)`;
  } catch {
    return pricing.completion + " / " + pricing.prompt;
  }
}

// Format model context
export function formatContext(contextLength: number): string {
  if (contextLength >= 1000000) return "1M";
  if (contextLength >= 200000) return "200K";
  if (contextLength >= 100000) return "100K";
  return `${contextLength.toLocaleString()}`;
}
