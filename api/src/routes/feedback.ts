import { Router } from "express";
import type { DraftFeedbackEvent } from "@email-copilot/shared";
import { FeedbackEventModel } from "../models.js";

export const feedbackRouter = Router();

feedbackRouter.post("/", async (req, res) => {
  const event = req.body as DraftFeedbackEvent;
  if (!event.userId || !event.event) {
    res.status(400).json({ error: "userId and event are required." });
    return;
  }
  const saved = await FeedbackEventModel.create({
    userId: event.userId,
    draftEventId: event.draftEventId,
    event: event.event,
    rating: event.rating,
    metadata: event.metadata
  });
  res.json({ id: String(saved._id), ok: true });
});
