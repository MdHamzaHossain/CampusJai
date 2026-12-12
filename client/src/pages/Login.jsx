// Log in page
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthArt from "../components/AuthArt.jsx";
import { api } from "../lib/api.js";
import { useAuth } from "../lib/auth.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    try {
      const user = await api("/login", { method: "POST", body: { email, password } });
      login(user);
      navigate(user.role === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <div className="auth">
        <AuthArt />
        <form className="glass auth-card" onSubmit={submit}>
          <h2 style={{ marginBottom: 4 }}>Welcome back</h2>
          <p className="muted" style={{ marginTop: 0 }}>Log in with your university email.</p>
          <div className="field">
            <label htmlFor="email">University email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john.doe@ndub.edu.bd" required />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          {error && <div className="error-box">{error}</div>}
          <button className="btn btn-primary" type="submit" style={{ width: "100%" }}>Log in</button>
          <p className="hint" style={{ textAlign: "center" }}>
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
