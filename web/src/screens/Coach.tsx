import { useEffect, useState } from "react";
import { api } from "../api/client.js";
import { t } from "../lib/i18n.js";

export default function Coach() {
  const [hint, setHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function load(force = false) {
    setBusy(true);
    setErr(null);
    try {
      const r = await api.coach(force);
      setHint(r.hint);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { load(false); }, []);

  return (
    <div className="container">
      <h1>{t.coach.title}</h1>
      <div className="card">
        {busy ? <p>{t.dashboard.aiLoading}</p> : hint ? <p style={{ color: "#e8ecf1" }}>{hint}</p> : <p>—</p>}
        {err && <div className="error">{err}</div>}
      </div>
      <button onClick={() => load(true)} disabled={busy}>{t.coach.refresh}</button>
    </div>
  );
}
