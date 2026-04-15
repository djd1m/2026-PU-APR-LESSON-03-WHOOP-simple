import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, auth } from "../api/client.js";
import { t } from "../lib/i18n.js";

export default function Auth() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const fn = mode === "login" ? api.login : api.register;
      const { token } = await fn(email, password);
      auth.set(token);
      nav("/");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <h1>{t.appName}</h1>
      <p>{t.tagline}</p>
      <form className="card stack" onSubmit={submit}>
        <div>
          <label>{t.auth.email}</label>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label>{t.auth.password}</label>
          <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {err && <div className="error">{err}</div>}
        <button type="submit" disabled={busy}>
          {mode === "login" ? t.auth.login : t.auth.register}
        </button>
        <button type="button" className="ghost" onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? t.auth.toRegister : t.auth.toLogin}
        </button>
      </form>
    </div>
  );
}
