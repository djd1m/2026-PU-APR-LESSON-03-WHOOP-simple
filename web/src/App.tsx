import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { api, auth, Me } from "./api/client.js";
import TabBar from "./components/TabBar.js";
import Auth from "./screens/Auth.js";
import Onboarding from "./screens/Onboarding.js";
import CheckIn from "./screens/CheckIn.js";
import Dashboard from "./screens/Dashboard.js";
import Coach from "./screens/Coach.js";
import History from "./screens/History.js";
import Settings from "./screens/Settings.js";

type GuardState =
  | { kind: "loading" }
  | { kind: "anon" }
  | { kind: "needsOnboarding" }
  | { kind: "ready"; me: Me };

function useGuard(): GuardState {
  const [state, setState] = useState<GuardState>({ kind: "loading" });
  const loc = useLocation();

  useEffect(() => {
    if (!auth.token()) {
      setState({ kind: "anon" });
      return;
    }
    api.me()
      .then((me) => {
        if (!me.profile?.onboardedAt) setState({ kind: "needsOnboarding" });
        else setState({ kind: "ready", me });
      })
      .catch(() => {
        auth.clear();
        setState({ kind: "anon" });
      });
  }, [loc.pathname]);

  return state;
}

export default function App() {
  const guard = useGuard();
  const loc = useLocation();

  if (guard.kind === "loading") {
    return <div className="container"><p>…</p></div>;
  }

  if (guard.kind === "anon") {
    return (
      <Routes>
        <Route path="/auth" element={<Auth />} />
        <Route path="*" element={<Navigate to="/auth" replace />} />
      </Routes>
    );
  }

  if (guard.kind === "needsOnboarding") {
    return (
      <Routes>
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="*" element={<Navigate to="/onboarding" replace />} />
      </Routes>
    );
  }

  const showTabs = !loc.pathname.startsWith("/checkin");

  return (
    <>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/checkin" element={<CheckIn />} />
        <Route path="/coach" element={<Coach />} />
        <Route path="/history" element={<History />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {showTabs && <TabBar />}
    </>
  );
}
