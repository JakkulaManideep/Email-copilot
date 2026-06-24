import { describe, expect, it } from "vitest";
import { detectAISlang } from "./slang.js";

describe("AI-slang detection", () => {
  it("flags generic phrases that are not part of the user's fingerprint", () => {
    const findings = detectAISlang("I hope this email finds you well. Please let me know if you have any questions.", {
      commonPhrases: ["sounds good i", "happy to help"]
    });

    expect(findings.map((finding) => finding.phrase)).toContain("I hope this email finds you well");
    expect(findings.length).toBe(2);
  });

  it("does not flag a phrase when it appears in the user's own phrase bank", () => {
    const findings = detectAISlang("Please let me know if you have any questions.", {
      commonPhrases: ["please let me know if you have any questions"]
    });

    expect(findings).toHaveLength(0);
  });
});
