import config from "../config/config.js";

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";

export class LlmServiceError extends Error {
  constructor(message, statusCode = 502) {
    super(message);
    this.name = "LlmServiceError";
    this.statusCode = statusCode;
  }
}

function parseJsonResponse(content) {
  const cleaned = String(content || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned);
}

/**
 * Calls Groq chat completions in JSON mode with timeout, retry on transient failure,
 * and structured error mapping.
 */
export async function generateStructuredJson({
  systemPrompt,
  userPrompt,
  temperature = 0.1,
  maxTokens = 4096,
  maxRetries = 1,
}) {
  if (!config.GROQ_API_KEY) {
    throw new LlmServiceError("GROQ_API_KEY is not configured on the server.", 503);
  }

  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.CV_LLM_TIMEOUT_MS);

    try {
      const response = await fetch(GROQ_CHAT_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${config.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: config.GROQ_MODEL,
          temperature,
          max_tokens: maxTokens,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        if (response.status === 429) {
          throw new LlmServiceError("CV parser rate limit reached. Please try again shortly.", 429);
        }
        if (response.status >= 500 && attempt < maxRetries) {
          continue;
        }
        throw new LlmServiceError(
          `Groq API error (${response.status}): ${errBody.slice(0, 200)}`,
          502
        );
      }

      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) {
        if (attempt < maxRetries) continue;
        throw new LlmServiceError("Empty response from Groq LLM.", 502);
      }

      try {
        return parseJsonResponse(content);
      } catch {
        if (attempt < maxRetries) continue;
        throw new LlmServiceError("Groq LLM returned invalid JSON.", 502);
      }
    } catch (err) {
      if (err instanceof LlmServiceError) throw err;
      if (err.name === "AbortError") {
        if (attempt < maxRetries) continue;
        throw new LlmServiceError("CV parsing timed out. Please try again.", 504);
      }
      if (attempt < maxRetries) continue;
      throw new LlmServiceError(err.message || "Failed to contact Groq LLM.", 502);
    } finally {
      clearTimeout(timer);
    }
  }
}
