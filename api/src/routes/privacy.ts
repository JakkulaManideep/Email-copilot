import { Router } from "express";
import { AuditLogModel, ContactProfileModel, OAuthTokenModel, ToneProfileModel } from "../models.js";

export const privacyRouter = Router();

privacyRouter.delete("/profile", async (req, res) => {
  const { userId } = req.body ?? {};
  if (!userId) {
    res.status(400).json({ error: "userId is required." });
    return;
  }
  await ToneProfileModel.deleteMany({ userId });
  await ContactProfileModel.deleteMany({ userId });
  await AuditLogModel.create({ userId, action: "profile_deleted" });
  res.json({ ok: true });
});

privacyRouter.delete("/contact-profile", async (req, res) => {
  const { userId, contactEmail } = req.body ?? {};
  if (!userId || !contactEmail) {
    res.status(400).json({ error: "userId and contactEmail are required." });
    return;
  }
  await ContactProfileModel.deleteMany({ userId, contactEmail });
  await AuditLogModel.create({ userId, action: "contact_profile_deleted", metadata: { contactEmail } });
  res.json({ ok: true });
});

privacyRouter.delete("/disconnect", async (req, res) => {
  const { userId } = req.body ?? {};
  if (!userId) {
    res.status(400).json({ error: "userId is required." });
    return;
  }
  await OAuthTokenModel.deleteMany({ userId, provider: "google" });
  await AuditLogModel.create({ userId, action: "google_oauth_disconnected" });
  res.json({ ok: true });
});

privacyRouter.get("/audit", async (req, res) => {
  const userId = String(req.query.userId ?? "");
  if (!userId) {
    res.status(400).json({ error: "userId query parameter is required." });
    return;
  }
  const logs = await AuditLogModel.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
  res.json(
    logs.map((log) => ({
      id: String(log._id),
      action: log.action,
      metadata: log.metadata,
      createdAt: (log as any).createdAt
    }))
  );
});
