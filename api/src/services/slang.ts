import type { AISlangFinding, ToneProfile } from "@email-copilot/shared";

const genericPhrases = [
  {
    phrase: "I hope this email finds you well",
    suggestion: "Hope you're doing well",
    reason: "This is a common generic opener."
  },
  {
    phrase: "I wanted to reach out",
    suggestion: "I'm writing because",
    reason: "This often reads like boilerplate."
  },
  {
    phrase: "Thank you for your understanding",
    suggestion: "Thanks for working with me on this",
    reason: "This is common support-style AI phrasing."
  },
  {
    phrase: "Please let me know if you have any questions",
    suggestion: "Happy to clarify anything",
    reason: "This is a frequent generic closer."
  },
  {
    phrase: "I would be happy to assist",
    suggestion: "I can help with that",
    reason: "This sounds more like an assistant than a person."
  }
];

export function detectAISlang(text: string, profile?: Partial<ToneProfile>): AISlangFinding[] {
  const lower = text.toLowerCase();
  const personalPhrases = (profile?.commonPhrases ?? []).map((phrase) => phrase.toLowerCase());

  return genericPhrases.flatMap((entry) => {
    const index = lower.indexOf(entry.phrase.toLowerCase());
    if (index === -1) return [];
    if (personalPhrases.some((phrase) => phrase.includes(entry.phrase.toLowerCase()))) return [];

    return [
      {
        phrase: text.slice(index, index + entry.phrase.length),
        reason: entry.reason,
        suggestion: entry.suggestion,
        severity: entry.phrase.length > 28 ? "high" : "medium",
        startIndex: index,
        endIndex: index + entry.phrase.length
      } satisfies AISlangFinding
    ];
  });
}
