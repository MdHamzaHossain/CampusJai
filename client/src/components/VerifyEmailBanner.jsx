// Shown to logged-in students who have not verified their email yet.
// Until they do, they can browse but not post, attend, join teams or report.
import { useState } from "react";
import { LuMailWarning } from "react-icons/lu";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

export default function VerifyEmailBanner() {
  const { user } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);

  if (!user || user.emailVerifiedAt) return null;

  async function resend() {
    setMessage("");
    setError("");
    setSending(true);
    try {
      await api("/verify-email/resend", { method: "POST" });
      setMessage("A new link is on its way. Only the newest link works.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="page" style={{ paddingBottom: 0 }}>
      <div className="glass panel" role="status" style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <LuMailWarning style={{ fontSize: 22, flexShrink: 0 }} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <strong>Verify your email to take part.</strong>{" "}
          We sent a link to <strong>{user.email}</strong>. Until you open it, you can browse but not
          post events, attend, join teams or report.
          {/* there is no mail account in this project: the link is printed by the server */}
          <div className="muted" style={{ fontSize: 13, marginTop: 4 }}>
            Running locally? The link is printed in the server's terminal.
          </div>
          {message && <div className="success-box" style={{ marginTop: 8 }}>{message}</div>}
          {error && <div className="error-box" style={{ marginTop: 8 }}>{error}</div>}
        </div>
        <button className="btn btn-ghost btn-small" onClick={resend} disabled={sending}>
          {sending ? "Sending..." : "Resend link"}
        </button>
      </div>
    </div>
  );
}
