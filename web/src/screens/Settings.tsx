import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, auth, Me } from "../api/client.js";
import { t } from "../lib/i18n.js";

export default function Settings() {
  const [me, setMe] = useState<Me | null>(null);
  const nav = useNavigate();

  useEffect(() => { api.me().then(setMe).catch(() => setMe(null)); }, []);

  function logout() {
    auth.clear();
    nav("/auth");
  }

  return (
    <div className="container">
      <h1>{t.settings.title}</h1>
      <div className="card">
        <p className="muted">{t.settings.email}</p>
        <p style={{ color: "#e8ecf1" }}>{me?.email ?? "—"}</p>
      </div>
      <button className="secondary" onClick={logout}>{t.settings.logout}</button>
    </div>
  );
}
