// "Report" button: sends a report about a fake event or a wrong exam date to the admins.
import { useState } from "react";
import { LuFlag } from "react-icons/lu";
import Modal from "./Modal.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

export default function ReportButton({ targetType, targetId, small = false }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  if (!user) return null;

  async function send(e) {
    e.preventDefault();
    setError("");
    try {
      await api("/reports", { method: "POST", body: { targetType, targetId, reason } });
      setMessage("Thanks. An admin will check this.");
      setReason("");
    } catch (err) {
      setError(err.message);
    }
  }

  const what = targetType === "EVENT" ? "this event" : "this exam date";

  return (
    <>
      <button
        className={small ? "icon-btn" : "btn btn-ghost"}
        onClick={() => setOpen(true)}
        title={`Report ${what}`}
        aria-label={`Report ${what}`}
        style={small ? { width: 30, height: 30 } : undefined}
      >
        <LuFlag />
        {!small && "Report"}
      </button>

      {open && (
        <Modal title={`Report ${what}`} onClose={() => { setOpen(false); setMessage(""); }}>
          {message ? (
            <div className="success-box">{message}</div>
          ) : (
            <form onSubmit={send}>
              <div className="field">
                <label htmlFor="reason">What is wrong?</label>
                <textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={
                    targetType === "EVENT"
                      ? "e.g. It asks for a bKash payment and looks fake"
                      : "e.g. Our midterms start a week later"
                  }
                />
              </div>
              {error && <div className="error-box">{error}</div>}
              <button className="btn btn-primary" type="submit">Send report</button>
            </form>
          )}
        </Modal>
      )}
    </>
  );
}
