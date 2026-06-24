import cors from "cors";
import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { config } from "./config.js";
import { connectDatabase } from "./db.js";
import { authRouter } from "./routes/auth.js";
import { draftsRouter } from "./routes/drafts.js";
import { feedbackRouter } from "./routes/feedback.js";
import { profileRouter } from "./routes/profile.js";
import { privacyRouter } from "./routes/privacy.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: config.extensionOrigin === "*" ? true : config.extensionOrigin }));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 60_000, limit: 120 }));
app.use((req, _res, next) => {
  console.info(`${req.method} ${req.path}`);
  next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "email-copilot-api" });
});

app.use("/auth/google", authRouter);
app.use("/profile", profileRouter);
app.use("/drafts", draftsRouter);
app.use("/feedback", feedbackRouter);
app.use("/privacy", privacyRouter);

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const message = err instanceof Error ? err.message : "Unexpected error";
  console.error(err);
  res.status(500).json({ error: message });
});

await connectDatabase();

app.listen(config.port, () => {
  console.info(`Email Copilot API listening on ${config.port}`);
});
