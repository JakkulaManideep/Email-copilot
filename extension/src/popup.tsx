import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { scanProfile, startOAuth } from "./api";
import "./popup.css";

function Popup() {
  const [apiBaseUrl, setApiBaseUrl] = useState("http://localhost:4000");
  const [userId, setUserId] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [status, setStatus] = useState("");
  const [maxMessages, setMaxMessages] = useState(100);

  useEffect(() => {
    chrome.storage.sync.get({ apiBaseUrl, userId: "", userEmail: "" }).then((settings) => {
      setApiBaseUrl(settings.apiBaseUrl);
      setUserId(settings.userId);
      setUserEmail(settings.userEmail);
    });
  }, []);

  async function save() {
    await chrome.storage.sync.set({ apiBaseUrl, userId, userEmail });
    setStatus("Saved.");
  }

  async function connect() {
    await save();
    const { url } = await startOAuth(userEmail);
    chrome.tabs.create({ url });
  }

  async function rescan() {
    setStatus("Scanning sent mail...");
    await scanProfile(maxMessages);
    setStatus("Tone profile updated. Raw email bodies were not retained.");
  }

  return (
    <main>
      <h1>Email Copilot</h1>
      <p>Connect Gmail, build your tone fingerprint, then use the Copilot button inside Gmail.</p>

      <label>
        API URL
        <input value={apiBaseUrl} onChange={(event) => setApiBaseUrl(event.target.value)} />
      </label>

      <label>
        User ID
        <input value={userId} onChange={(event) => setUserId(event.target.value)} placeholder="Mongo user id after OAuth" />
      </label>

      <label>
        Gmail address
        <input value={userEmail} onChange={(event) => setUserEmail(event.target.value)} placeholder="you@example.com" />
      </label>

      <label>
        Sent emails to scan
        <input type="number" min={10} max={500} value={maxMessages} onChange={(event) => setMaxMessages(Number(event.target.value))} />
      </label>

      <button onClick={save}>Save settings</button>
      <button onClick={connect}>Connect Gmail</button>
      <button onClick={rescan} disabled={!userId}>Rescan tone</button>

      {status && <p className="status">{status}</p>}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Popup />);
