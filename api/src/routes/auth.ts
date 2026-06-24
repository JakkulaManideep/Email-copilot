import { Router } from "express";
import { google } from "googleapis";
import { AuditLogModel, OAuthTokenModel, UserModel } from "../models.js";
import { encryptSecret } from "../services/crypto.js";
import { gmailScopes, oauthClient } from "../services/gmail.js";

export const authRouter = Router();

authRouter.post("/start", (req, res) => {
  const { userHint } = req.body ?? {};
  const client = oauthClient();
  const url = client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: gmailScopes,
    login_hint: userHint
  });
  res.json({ url });
});

authRouter.get("/callback", async (req, res) => {
  const code = String(req.query.code ?? "");
  if (!code) {
    res.status(400).send("Missing OAuth code.");
    return;
  }

  const client = oauthClient();
  const { tokens } = await client.getToken(code);
  client.setCredentials(tokens);

  const oauth2 = google.oauth2({ auth: client, version: "v2" });
  const me = await oauth2.userinfo.get();
  const email = me.data.email;
  if (!email) throw new Error("Google account did not return an email.");

  const user = await UserModel.findOneAndUpdate(
    { email },
    { email, googleSub: me.data.id },
    { upsert: true, new: true }
  );

  await OAuthTokenModel.findOneAndUpdate(
    { userId: user._id, provider: "google" },
    {
      userId: user._id,
      provider: "google",
      encryptedAccessToken: encryptSecret(tokens.access_token),
      encryptedRefreshToken: encryptSecret(tokens.refresh_token),
      expiryDate: tokens.expiry_date,
      scopes: tokens.scope?.split(" ") ?? gmailScopes
    },
    { upsert: true, new: true }
  );

  await AuditLogModel.create({ userId: user._id, action: "google_oauth_connected", metadata: { email } });

  res.send("Email Copilot is connected. You can close this tab.");
});
