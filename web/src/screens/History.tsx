import { useEffect, useState } from "react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { api, Score } from "../api/client.js";
import { t } from "../lib/i18n.js";

export default function History() {
  const [range, setRange] = useState<7 | 30>(7);
  const [data, setData] = useState<Score[]>([]);

  useEffect(() => { api.history(range).then(setData); }, [range]);

  const chart = data.map((s) => ({
    date: s.date.slice(5, 10),
    recovery: s.recovery,
    strain: Math.round(s.strain * 5),
    sleep: s.sleep,
  }));

  return (
    <div className="container">
      <h1>{t.history.title}</h1>
      <div className="row" style={{ marginBottom: 14 }}>
        <button className={range === 7 ? "" : "secondary"} onClick={() => setRange(7)}>{t.history.week}</button>
        <button className={range === 30 ? "" : "secondary"} onClick={() => setRange(30)}>{t.history.month}</button>
      </div>

      {data.length === 0 ? (
        <div className="card"><p>{t.history.empty}</p></div>
      ) : (
        <div className="card" style={{ height: 260 }}>
          <ResponsiveContainer>
            <BarChart data={chart}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3138" />
              <XAxis dataKey="date" stroke="#9aa3af" fontSize={11} />
              <YAxis stroke="#9aa3af" fontSize={11} width={28} />
              <Tooltip contentStyle={{ background: "#1a1d21", border: "1px solid #2d3138" }} />
              <Bar dataKey="recovery" fill="#4ade80" />
              <Bar dataKey="sleep" fill="#22d3ee" />
              <Bar dataKey="strain" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
