// Opened from the link in the verification email: /verify-email?token=...
// The server only accepts the link from the logged-in owner of the account,
// so logged-out visitors are sent to log in first and then brought back here.
// Sends the token to the server once, then shows the result.
import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useLocation, useSearchParams } from "react-router-dom";
import { LuMailCheck, LuMailX } from "react-icons/lu";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const location = useLocation();
  const { user, refresh } = useAuth();
  const [status, setStatus] = useState("checking");
  const [error, setError] = useState("");
  // React runs effects twice in development; a link works only once
  const sent = useRef(false);

  useEffect(() => {
    if (!user || sent.current) return;
    sent.current = true;
    api("/verify-email", { method: "POST", body: { token: params.get("token") || "" } })
      .then(() => {
        setStatus("done");
        refresh();
      })
      .catch((err) => {
        setError(err.message);
        setStatus("failed");
      });
  }, [user]);

  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return (
    <div className="page">
      <div className="glass panel empty">
        {status === "checking" && <h2>Checking your link...</h2>}

        {status === "done" && (
          <>
            <LuMailCheck />
            <h2 style={{ margin: "6px 0" }}>Your email is verified</h2>
            <p className="muted">You can now post events, attend, join teams and report.</p>
            <Link to="/" className="btn btn-primary">Back to all events</Link>
          </>
        )}

        {status === "failed" && (
          <>
            <LuMailX />
            <h2 style={{ margin: "6px 0" }}>This link did not work</h2>
            <div className="error-box" style={{ margin: "8px 0" }}>{error}</div>
            <p className="muted">You can ask for a new link from the banner at the top of the page.</p>
            <Link to="/" className="btn btn-primary">Back to all events</Link>
          </>
        )}
      </div>
    </div>
  );
}
