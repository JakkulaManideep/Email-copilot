import { Router } from "express";
import { AuditLogModel, ToneProfileModel, UserModel } from "../models.js";
import { fetchSentEmailBodies } from "../services/gmail.js";
import { buildToneProfile } from "../services/tone.js";

export const profileRouter = Router();

profileRouter.post("/scan", async (req, res) => {
  const { userId, maxMessages = 100 } = req.body ?? {};
  if (!userId) {
    res.status(400).json({ error: "userId is required." });
    return;
  }

  const bodies = await fetchSentEmailBodies(userId, Number(maxMessages));
  const profile = buildToneProfile(userId, bodies.map((body) => ({ body })));
  const saved = await ToneProfileModel.findOneAndUpdate(
    { userId },
    { ...profile, userId, lastScannedAt: new Date(profile.lastScannedAt) },
    { upsert: true, new: true }
  );
  await AuditLogModel.create({
    userId,
    action: "tone_profile_scanned",
    metadata: { sampleCount: bodies.length, rawBodiesPersisted: false }
  });
  res.json(toProfile(saved));
});

profileRouter.get("/me", async (req, res) => {
  const userId = String(req.query.userId ?? "");
  if (!userId) {
    res.status(400).json({ error: "userId query parameter is required." });
    return;
  }
  const profile = await ToneProfileModel.findOne({ userId }).sort({ updatedAt: -1 }).lean();
  res.json(profile ? toProfile(profile) : null);
});

profileRouter.get("/user", async (req, res) => {
  const email = String(req.query.email ?? "");
  if (!email) {
    res.status(400).json({ error: "email query parameter is required." });
    return;
  }
  const user = await UserModel.findOne({ email }).lean();
  res.json(user ? { id: String(user._id), email: user.email } : null);
});

function toProfile(profile: any) {
  return {
    id: String(profile._id),
    userId: String(profile.userId),
    formality: profile.formality ?? 50,
    warmth: profile.warmth ?? 50,
    directness: profile.directness ?? 50,
    averageSentenceLength: profile.averageSentenceLength ?? 0,
    averageEmailLength: profile.averageEmailLength ?? 0,
    greetingPatterns: profile.greetingPatterns ?? [],
    signOffPatterns: profile.signOffPatterns ?? [],
    punctuationHabits: profile.punctuationHabits ?? [],
    commonPhrases: profile.commonPhrases ?? [],
    hedgingMarkers: profile.hedgingMarkers ?? [],
    confidenceMarkers: profile.confidenceMarkers ?? [],
    sampleCount: profile.sampleCount ?? 0,
    lastScannedAt: profile.lastScannedAt?.toISOString?.() ?? new Date().toISOString()
  };
}
