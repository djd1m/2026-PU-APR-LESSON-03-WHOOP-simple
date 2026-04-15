import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api/client.js";
import { t } from "../lib/i18n.js";

const TOTAL = 4;

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [workType, setWorkType] = useState<"remote" | "office" | "hybrid">("remote");
  const [sleep, setSleep] = useState(7.5);
  const [stress, setStress] = useState(3);
  const [wearable, setWearable] = useState<"none" | "whoop" | "apple" | "mi">("none");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  async function finish() {
    setBusy(true);
    try {
      await api.updateProfile({
        workType,
        typicalSleepHrs: sleep,
        stressBaseline: stress,
        wearable,
        finishOnboarding: true,
      });
      nav("/");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container">
      <p className="muted">{t.onboarding.step(step, TOTAL)}</p>
      <h1>{t.onboarding.welcome}</h1>
      <p>{t.onboarding.welcomeSub}</p>

      <div className="card stack">
        {step === 1 && (
          <div>
            <label>{t.onboarding.workType}</label>
            <select value={workType} onChange={(e) => setWorkType(e.target.value as typeof workType)}>
              <option value="remote">{t.onboarding.workRemote}</option>
              <option value="office">{t.onboarding.workOffice}</option>
              <option value="hybrid">{t.onboarding.workHybrid}</option>
            </select>
          </div>
        )}
        {step === 2 && (
          <div>
            <label>{t.onboarding.sleep}: {sleep} ч</label>
            <input type="range" min={4} max={11} step={0.5} value={sleep} onChange={(e) => setSleep(Number(e.target.value))} />
          </div>
        )}
        {step === 3 && (
          <div>
            <label>{t.onboarding.stress}: {stress}</label>
            <input type="range" min={1} max={5} value={stress} onChange={(e) => setStress(Number(e.target.value))} />
          </div>
        )}
        {step === 4 && (
          <div>
            <label>{t.onboarding.wearable}</label>
            <select value={wearable} onChange={(e) => setWearable(e.target.value as typeof wearable)}>
              <option value="none">{t.onboarding.wNone}</option>
              <option value="whoop">{t.onboarding.wWhoop}</option>
              <option value="apple">{t.onboarding.wApple}</option>
              <option value="mi">{t.onboarding.wMi}</option>
            </select>
          </div>
        )}

        <div className="row">
          {step > 1 && (
            <button className="secondary" onClick={() => setStep(step - 1)}>{t.onboarding.back}</button>
          )}
          {step < TOTAL ? (
            <button onClick={() => setStep(step + 1)}>{t.onboarding.next}</button>
          ) : (
            <button onClick={finish} disabled={busy}>{t.onboarding.finish}</button>
          )}
        </div>
      </div>
    </div>
  );
}
