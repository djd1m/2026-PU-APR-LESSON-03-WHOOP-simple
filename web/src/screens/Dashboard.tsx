import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { api, Score } from "../api/client.js";
import Gauge from "../components/Gauge.js";
import { t } from "../lib/i18n.js";

export default function Dashboard() {
  const [today, setToday] = useState<Score | null>(null);
  const [history, setHistory] = useState<Score[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [s, h] = await Promise.all([api.todayScore().catch(() => null), api.history(7)]);
      setToday(s);
      setHistory(h);
      if (s?.aiHint) setHint(s.aiHint);
    })();
  }, []);

  async function loadCoach(force = false) {
    setAiBusy(true);
    setAiErr(null);
    try {
      const r = await api.coach(force);
      setHint(r.hint);
    } catch (e) {
      setAiErr((e as Error).message);
    } finally {
      setAiBusy(false);
    }
  }

  const chartData = history.map((s) => ({
    date: s.date.slice(5, 10),
    recovery: s.recovery,
    sleep: s.sleep,
  }));

  return (
    <div className="container">
      <h1>{t.dashboard.hello}</h1>

      {!today ? (
        <div className="card">
          <p>{t.dashboard.noData}</p>
          <Link to="/checkin"><button>{t.dashboard.doCheckin}</button></Link>
        </div>
      ) : (
        <>
          <div className="card">
            <Gauge value={today.recovery} label={t.dashboard.recovery} />
            <div className="score-row">
              <div className="score-tile">
                <div className="label">{t.dashboard.strain}</div>
                <div className="value">{today.strain.toFixed(1)}</div>
              </div>
              <div className="score-tile">
                <div className="label">{t.dashboard.sleep}</div>
                <div className="value">{today.sleep}</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2>{t.dashboard.trend7}</h2>
            <div style={{ height: 160 }}>
              <ResponsiveContainer>
                <LineChart data={chartData}>
                  <XAxis dataKey="date" stroke="#9aa3af" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#9aa3af" fontSize={11} width={28} />
                  <Tooltip contentStyle={{ background: "#1a1d21", border: "1px solid #2d3138" }} />
                  <Line type="monotone" dataKey="recovery" stroke="#4ade80" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="sleep" stroke="#22d3ee" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h2>{t.dashboard.aiCard}</h2>
            {hint ? (
              <p style={{ color: "#e8ecf1" }}>{hint}</p>
            ) : (
              <p>{aiBusy ? t.dashboard.aiLoading : "—"}</p>
            )}
            {aiErr && <div className="error">{aiErr}</div>}
            <div className="row">
              <button onClick={() => loadCoach(false)} disabled={aiBusy}>
                {hint ? t.dashboard.aiRefresh : t.dashboard.aiMore}
              </button>
              <Link to="/coach" style={{ flex: 1 }}>
                <button className="secondary">{t.dashboard.aiMore}</button>
              </Link>
            </div>
          </div>

          <Link to="/checkin"><button className="secondary">{t.dashboard.doCheckin}</button></Link>
        </>
      )}
    </div>
  );
}
