import type { ToneProfile } from "@email-copilot/shared";

const hedges = ["maybe", "possibly", "i think", "i believe", "just", "perhaps", "might"];
const confidence = ["will", "can", "definitely", "confirmed", "i recommend", "let's"];

export interface EmailSample {
  body: string;
  to?: string[];
}

export function buildToneProfile(userId: string, samples: EmailSample[]): Omit<ToneProfile, "id"> {
  const bodies = samples.map((sample) => sample.body).filter(Boolean);
  const allText = bodies.join("\n").toLowerCase();
  const sentences = bodies.flatMap((body) => body.split(/[.!?]+/).map((part) => part.trim()).filter(Boolean));
  const words = allText.match(/\b[\w']+\b/g) ?? [];

  const greetingPatterns = topMatches(bodies, /^(hi|hello|hey|dear|good morning|good afternoon)[^,\n]*/gim);
  const signOffPatterns = topMatches(bodies, /(best|thanks|thank you|regards|cheers|appreciate it|talk soon),?$/gim);
  const commonPhrases = commonNgrams(words, 3).slice(0, 12);

  return {
    userId,
    formality: scoreFormality(allText),
    warmth: scoreWarmth(allText),
    directness: scoreDirectness(allText),
    averageSentenceLength: sentences.length ? Math.round(words.length / sentences.length) : 0,
    averageEmailLength: bodies.length ? Math.round(words.length / bodies.length) : 0,
    greetingPatterns,
    signOffPatterns,
    punctuationHabits: punctuationHabits(bodies.join("\n")),
    commonPhrases,
    hedgingMarkers: hedges.filter((phrase) => allText.includes(phrase)),
    confidenceMarkers: confidence.filter((phrase) => allText.includes(phrase)),
    sampleCount: bodies.length,
    lastScannedAt: new Date().toISOString()
  };
}

export function scoreVoiceMatch(text: string, profile?: Partial<ToneProfile>) {
  if (!profile) {
    return { score: 55, label: "medium" as const, notes: ["No tone profile found, using neutral style."] };
  }

  const lower = text.toLowerCase();
  const phraseHits = (profile.commonPhrases ?? []).filter((phrase) => lower.includes(phrase.toLowerCase())).length;
  const signOffHit = (profile.signOffPatterns ?? []).some((phrase) => lower.includes(phrase.toLowerCase()));
  const greetingHit = (profile.greetingPatterns ?? []).some((phrase) => lower.startsWith(phrase.toLowerCase()));
  const score = Math.min(96, 45 + phraseHits * 6 + (signOffHit ? 12 : 0) + (greetingHit ? 10 : 0));

  return {
    score,
    label: score >= 78 ? "high" as const : score >= 55 ? "medium" as const : "low" as const,
    notes: [
      phraseHits ? `Matched ${phraseHits} personal phrase patterns.` : "Few personal phrase patterns matched.",
      signOffHit ? "Sign-off resembles the user's style." : "Sign-off may need personalization."
    ]
  };
}

function scoreFormality(text: string) {
  const formal = count(text, ["regards", "sincerely", "appreciate", "following up", "would you"]);
  const casual = count(text, ["hey", "thanks!", "yep", "sure", "sounds good"]);
  return clamp(50 + formal * 8 - casual * 6);
}

function scoreWarmth(text: string) {
  return clamp(45 + count(text, ["thanks", "appreciate", "happy to", "hope", "great", "glad"]) * 7);
}

function scoreDirectness(text: string) {
  return clamp(55 + count(text, ["please", "can you", "let's", "i recommend", "deadline"]) * 6 - count(text, hedges) * 4);
}

function count(text: string, phrases: string[]) {
  return phrases.reduce((sum, phrase) => sum + (text.includes(phrase) ? 1 : 0), 0);
}

function clamp(value: number) {
  return Math.max(0, Math.min(100, value));
}

function topMatches(bodies: string[], pattern: RegExp) {
  const counts = new Map<string, number>();
  for (const body of bodies) {
    for (const match of body.matchAll(pattern)) {
      const value = match[0].trim();
      counts.set(value, (counts.get(value) ?? 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([value]) => value);
}

function commonNgrams(words: string[], size: number) {
  const counts = new Map<string, number>();
  for (let i = 0; i <= words.length - size; i += 1) {
    const phrase = words.slice(i, i + size).join(" ");
    if (hedges.includes(phrase) || confidence.includes(phrase)) continue;
    counts.set(phrase, (counts.get(phrase) ?? 0) + 1);
  }
  return [...counts.entries()]
    .filter(([, occurrences]) => occurrences > 1)
    .sort((a, b) => b[1] - a[1])
    .map(([phrase]) => phrase);
}

function punctuationHabits(text: string) {
  const habits = [];
  if ((text.match(/!/g) ?? []).length > 3) habits.push("uses exclamation marks");
  if ((text.match(/--/g) ?? []).length > 1) habits.push("uses double dashes");
  if ((text.match(/\.\.\./g) ?? []).length > 1) habits.push("uses ellipses");
  if (!habits.length) habits.push("minimal expressive punctuation");
  return habits;
}
