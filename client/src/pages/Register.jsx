// Create an account.
// The university is picked from the list (and guessed from the email).
// If it is missing, the student can add it, with its location on a map.
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LuPlus, LuMapPin, LuCheck } from "react-icons/lu";
import AuthArt from "../components/AuthArt.jsx";
import Modal from "../components/Modal.jsx";
import MapPicker from "../components/MapPicker.jsx";
import { useFetch } from "../lib/useFetch.js";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

const EMPTY = { name: "", email: "", password: "", studentId: "", department: "", universityId: "" };
const EMPTY_UNI = { name: "", shortName: "", address: "", city: "", latitude: null, longitude: null };

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { data: universities } = useFetch("/universities");

  const [form, setForm] = useState(EMPTY);
  const [newUni, setNewUni] = useState(null);       // filled in when adding a university
  const [showAddUni, setShowAddUni] = useState(false);
  const [uniDraft, setUniDraft] = useState(EMPTY_UNI);
  const [error, setError] = useState("");

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });
  const emailDomain = form.email.includes("@") ? form.email.split("@")[1].toLowerCase() : "";

  // after typing the email, pick the matching university automatically
  async function guessUniversity() {
    if (!emailDomain) return;
    try {
      const { university } = await api(`/universities/for-email?email=${encodeURIComponent(form.email)}`);
      if (university) {
        setForm((f) => ({ ...f, universityId: String(university.id) }));
        setNewUni(null);
      }
    } catch {
      // ignore - the student can still choose by hand
    }
  }

  function saveNewUniversity(e) {
    e.preventDefault();
    setNewUni(uniDraft);
    setForm({ ...form, universityId: "" });
    setShowAddUni(false);
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const body = { ...form };
      if (newUni) body.newUniversity = newUni;
      await api("/register", { method: "POST", body: body });
      // log straight in so the user does not have to type it again
      const user = await api("/login", { method: "POST", body: { email: form.email, password: form.password } });
      login(user);
      navigate("/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="auth">
        <AuthArt />
        <form className="glass auth-card" onSubmit={submit}>
          <h2 style={{ marginBottom: 4 }}>Create your account</h2>
          <p className="muted" style={{ marginTop: 0 }}>Only university emails ending in .edu.bd or .ac.bd.</p>

          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" value={form.name} onChange={set("name")} placeholder="John Doe" required />
          </div>
          <div className="field">
            <label htmlFor="email">University email</label>
            <input id="email" type="email" value={form.email} onChange={set("email")} onBlur={guessUniversity} placeholder="john.doe@ndub.edu.bd" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={form.password} onChange={set("password")} minLength={8} required />
          </div>
          <div className="row">
            <div className="field">
              <label htmlFor="studentId">Student ID</label>
              <input id="studentId" value={form.studentId} onChange={set("studentId")} placeholder="007" required />
            </div>
            <div className="field">
              <label htmlFor="department">Department</label>
              <input id="department" value={form.department} onChange={set("department")} placeholder="CSE" required />
            </div>
          </div>

          <div className="field">
            <label htmlFor="universityId">University</label>
            {newUni ? (
              <div className="picked-date" style={{ marginBottom: 0 }}>
                <LuCheck />
                <div style={{ flex: 1 }}>
                  <b style={{ fontSize: 15 }}>{newUni.name} ({newUni.shortName})</b>
                  <div className="hint">New university · {emailDomain}</div>
                </div>
                <button type="button" className="clear-link" onClick={() => setNewUni(null)}>Change</button>
              </div>
            ) : (
              <select id="universityId" value={form.universityId} onChange={set("universityId")} required>
                <option value="">Choose your university</option>
                {(universities || []).map((u) => (
                  <option key={u.id} value={u.id}>{u.shortName} - {u.name}</option>
                ))}
              </select>
            )}
            {!newUni && (
              <button type="button" className="clear-link" style={{ alignSelf: "flex-start" }} onClick={() => setShowAddUni(true)}>
                <LuPlus /> My university isn't on the list
              </button>
            )}
          </div>

          {error && <div className="error-box">{error}</div>}
          <button className="btn btn-primary" type="submit" style={{ width: "100%" }}>Create account</button>
          <p className="hint" style={{ textAlign: "center" }}>
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </div>

      {showAddUni && (
        <Modal title="Add your university" onClose={() => setShowAddUni(false)}>
          <form onSubmit={saveNewUniversity}>
            <div className="row">
              <div className="field">
                <label htmlFor="uni-name">Full name</label>
                <input id="uni-name" value={uniDraft.name} onChange={(e) => setUniDraft({ ...uniDraft, name: e.target.value })} placeholder="Khulna University" required />
              </div>
              <div className="field">
                <label htmlFor="uni-short">Short name</label>
                <input id="uni-short" value={uniDraft.shortName} onChange={(e) => setUniDraft({ ...uniDraft, shortName: e.target.value })} placeholder="KU" required />
              </div>
            </div>
            <div className="field">
              <span className="label"><LuMapPin /> Where is it?</span>
              <MapPicker onPick={(place) => setUniDraft((d) => ({ ...d, ...place, address: place.address || d.address }))} />
            </div>
            <div className="field">
              <label htmlFor="uni-address">Address</label>
              <input id="uni-address" value={uniDraft.address} onChange={(e) => setUniDraft({ ...uniDraft, address: e.target.value })} placeholder="Filled in from the map, or type it" required />
            </div>
            <div className="field">
              <label htmlFor="uni-city">City</label>
              <input id="uni-city" value={uniDraft.city} onChange={(e) => setUniDraft({ ...uniDraft, city: e.target.value })} placeholder="Dhaka" maxLength={60} required />
            </div>
            <p className="hint">
              Students of this university will need emails ending in <b>{emailDomain || "your-university.ac.bd"}</b>.
              {!emailDomain && " Type your email first."}
            </p>
            <button className="btn btn-primary" type="submit" disabled={!emailDomain}>Use this university</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
