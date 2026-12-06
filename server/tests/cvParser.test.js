import { describe, it, expect, vi, beforeEach } from "vitest";
import config from "../src/config/config.js";
import { sanitizeParsedProfile } from "../src/schemas/profile.schema.js";
import {
  backfillFromTextAndLinks,
  parseCvWithLlm,
} from "../src/services/cvParser.service.js";

describe("CV parser sanitization, date normalization & deterministic backfill", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("normalizes 2-digit/named months and MM/DD/YYYY or DD/MM/YYYY DOBs", () => {
    const out = sanitizeParsedProfile({
      basic: { dob: "05/21/2001" },
      proj: [{ title: "App", start: "May '24", end: "03/25" }],
    });

    expect(out.basic.dob).toBe("2001-05-21");
    expect(out.proj[0].start).toBe("2024-05");
    expect(out.proj[0].end).toBe("2025-03");
  });

  it("backfills missing phone, LinkedIn, portfolio, and platform handles from links/text without overwriting LLM fields", () => {
    const base = sanitizeParsedProfile({
      basic: { fullName: "Alice" },
      plat: { github: "custom_gh" },
    });

    const enriched = backfillFromTextAndLinks(base, {
      text: "Contact: +91 98765-43210 | Codeforces: https://codeforces.com/profile/alice_cf",
      links: [
        "https://www.linkedin.com/in/alice-dev",
        "https://github.com/other_gh",
        "https://leetcode.com/u/alice_lc/",
        "https://alice.dev",
      ],
    });

    expect(enriched.basic.phone).toBe("+91 98765-43210");
    expect(enriched.res.linkedin).toBe("https://www.linkedin.com/in/alice-dev");
    expect(enriched.res.portfolio).toBe("https://alice.dev");
    expect(enriched.plat.github).toBe("custom_gh"); // preserved existing LLM value
    expect(enriched.plat.leetcode).toBe("alice_lc");
    expect(enriched.plat.codeforces).toBe("alice_cf");
  });

  it("strips markdown fences and retries once on transient 5xx from Groq", async () => {
    const prevKey = config.GROQ_API_KEY;
    config.GROQ_API_KEY = "test-groq-key";

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: false,
        status: 503,
        text: async () => "Service Unavailable",
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          choices: [
            {
              message: {
                content:
                  '```json\n{"type":"Student","basic":{"fullName":"Alice"},"skills":{"langs":"JS, Python"}}\n```',
              },
            },
          ],
        }),
      });

    try {
      const parsed = await parseCvWithLlm({
        text: "Alice | Python, JS | https://github.com/alice-dev",
        links: ["https://leetcode.com/alice_lc"],
        fileName: "alice.pdf",
      });

      expect(fetchSpy).toHaveBeenCalledTimes(2);
      expect(parsed.basic.fullName).toBe("Alice");
      expect(parsed.skills.langs).toBe("JS, Python");
      expect(parsed.plat.github).toBe("alice-dev");
      expect(parsed.plat.leetcode).toBe("alice_lc");
    } finally {
      config.GROQ_API_KEY = prevKey;
    }
  });
});
