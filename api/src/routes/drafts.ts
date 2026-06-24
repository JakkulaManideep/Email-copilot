import { Router } from "express";
import type { DraftGenerationRequest, RewriteRequest } from "@email-copilot/shared";
import { DraftEventModel, ToneProfileModel } from "../models.js";
import { createAiProvider } from "../services/ai.js";
import { detectAISlang } from "../services/slang.js";
import { scoreVoiceMatch } from "../services/tone.js";

export const draftsRouter = Router();
const ai = createAiProvider();

draftsRouter.post("/generate", async (req, res) => {
  const input = req.body as DraftGenerationRequest;
  if (!input.userId || !input.threadText || !input.intent) {
    res.status(400).json({ error: "userId, threadText, and intent are required." });
    return;
  }

  const profile = await ToneProfileModel.findOne({ userId: input.userId }).lean();
  const result = await ai.generateDraft(input, profile ? normalizeProfile(profile) : undefined);
  const event = await DraftEventModel.create({
    userId: input.userId,
    recipientEmail: input.recipientEmail,
    intent: input.intent,
    variant: input.variant,
    confidence: result.confidence,
    voiceMatchScore: result.voiceMatch.score,
    aiSlangCount: result.aiSlang.length
  });
  res.json({ ...result, draftEventId: String(event._id) });
});

draftsRouter.post("/rewrite", async (req, res) => {
  const input = req.body as RewriteRequest;
  if (!input.userId || !input.fullDraft || !input.selectedText || !input.mode) {
    res.status(400).json({ error: "userId, fullDraft, selectedText, and mode are required." });
    return;
  }
  const profile = await ToneProfileModel.findOne({ userId: input.userId }).lean();
  res.json(await ai.rewriteDraft(input, profile ? normalizeProfile(profile) : undefined));
});

draftsRouter.post("/analyze", async (req, res) => {
  const { userId, text } = req.body ?? {};
  if (!userId || !text) {
    res.status(400).json({ error: "userId and text are required." });
    return;
  }
  const profile = await ToneProfileModel.findOne({ userId }).lean();
  const normalized = profile ? normalizeProfile(profile) : undefined;
  const aiSlang = detectAISlang(text, normalized);
  const voiceMatch = scoreVoiceMatch(text, normalized);
  res.json({
    voiceMatch,
    aiSlang,
    aiSmellScore: Math.min(100, aiSlang.length * 22),
    riskyCommitments: ["I will", "I'll", "by Friday", "tomorrow"].filter((phrase) =>
      String(text).toLowerCase().includes(phrase.toLowerCase())
    )
  });
});

function normalizeProfile(profile: any) {
  return {
    id: String(profile._id),
    userId: String(profile.userId),
    formality: profile.formality,
    warmth: profile.warmth,
    directness: profile.directness,
    averageSentenceLength: profile.averageSentenceLength,
    averageEmailLength: profile.averageEmailLength,
    greetingPatterns: profile.greetingPatterns,
    signOffPatterns: profile.signOffPatterns,
    punctuationHabits: profile.punctuationHabits,
    commonPhrases: profile.commonPhrases,
    hedgingMarkers: profile.hedgingMarkers,
    confidenceMarkers: profile.confidenceMarkers,
    sampleCount: profile.sampleCount,
    lastScannedAt: profile.lastScannedAt?.toISOString?.() ?? new Date().toISOString()
  };
}
