const BASE = "/api";
const TOKEN_KEY = "wellness.token";

export const auth = {
  token: () => localStorage.getItem(TOKEN_KEY),
  set: (t: string) => localStorage.setItem(TOKEN_KEY, t),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = auth.token();
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  const text = await res.text();
  const body = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const msg = typeof body?.error === "string" ? body.error : `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return body as T;
}

export type Profile = {
  userId: string;
  workType: string | null;
  typicalSleepHrs: number | null;
  stressBaseline: number | null;
  wearable: string | null;
  language: string;
  onboardedAt: string | null;
};

export type Me = {
  id: string;
  email: string;
  createdAt: string;
  profile: Profile | null;
};

export type CheckIn = {
  id: string;
  date: string;
  sleepHrs: number;
  sleepQual: number;
  stress: number;
  exerciseMin: number;
  mood: number;
};

export type Score = {
  date: string;
  recovery: number;
  strain: number;
  sleep: number;
  aiHint: string | null;
  aiHintAt: string | null;
};

export const api = {
  register: (email: string, password: string) =>
    request<{ token: string; userId: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  login: (email: string, password: string) =>
    request<{ token: string; userId: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  me: () => request<Me>("/me"),
  updateProfile: (patch: Partial<Profile> & { finishOnboarding?: boolean }) =>
    request<Profile>("/me/profile", { method: "PUT", body: JSON.stringify(patch) }),
  submitCheckin: (c: Omit<CheckIn, "id" | "date">) =>
    request<{ checkin: CheckIn; score: Score }>("/checkins", {
      method: "POST",
      body: JSON.stringify(c),
    }),
  todayScore: () => request<Score | null>("/scores/today"),
  history: (days = 7) => request<Score[]>(`/scores/history?days=${days}`),
  coach: (force = false) =>
    request<{ hint: string; cached: boolean }>("/ai/coach", {
      method: "POST",
      body: JSON.stringify({ context: "coach", force }),
    }),
};
