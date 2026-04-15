import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { t } from "../lib/i18n.js";

export default function CheckIn() {
  const [sleepHrs, setSleepHrs] = useState(7.5);
  const [sleepQual, setSleepQual] = useState(3);
  const [stress, setStress] = useState(3);
  const [exerciseMin, setExerciseMin] = useState(20);
  const [mood, setMood] = useState(3);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const nav = useNavigate();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await api.submitCheckin({ sleepHrs, sleepQual, stress, exerciseMin, mood });
      nav("/");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <h1>{t.checkin.title}</h1>
      <p>{t.checkin.sub}</p>
      <form className="card stack" onSubmit={submit}>
        <div>
          <label>{t.checkin.sleepHrs}: {sleepHrs}</label>
          <input type="range" min={0} max={12} step={0.5} value={sleepHrs} onChange={(e) => setSleepHrs(Number(e.target.value))} />
        </div>
        <div>
          <label>{t.checkin.sleepQual}: {sleepQual}</label>
          <input type="range" min={1} max={5} value={sleepQual} onChange={(e) => setSleepQual(Number(e.target.value))} />
        </div>
        <div>
          <label>{t.checkin.stress}: {stress}</label>
          <input type="range" min={1} max={5} value={stress} onChange={(e) => setStress(Number(e.target.value))} />
        </div>
        <div>
          <label>{t.checkin.exercise}: {exerciseMin}</label>
          <input type="range" min={0} max={240} step={5} value={exerciseMin} onChange={(e) => setExerciseMin(Number(e.target.value))} />
        </div>
        <div>
          <label>{t.checkin.mood}: {mood}</label>
          <input type="range" min={1} max={5} value={mood} onChange={(e) => setMood(Number(e.target.value))} />
        </div>
        {err && <div className="error">{err}</div>}
        <button type="submit" disabled={busy}>{t.checkin.submit}</button>
      </form>
    </div>
  );
}
