type Props = { value: number; label: string };

export default function Gauge({ value, label }: Props) {
  const clamped = Math.max(0, Math.min(100, value));
  const color = clamped < 33 ? "#ef4444" : clamped < 66 ? "#f59e0b" : "#4ade80";
  const radius = 80;
  const circumference = Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div style={{ textAlign: "center" }}>
      <svg viewBox="0 0 200 120" width="220" height="130">
        <path
          d={`M 20 100 A ${radius} ${radius} 0 0 1 180 100`}
          fill="none"
          stroke="#2d3138"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d={`M 20 100 A ${radius} ${radius} 0 0 1 180 100`}
          fill="none"
          stroke={color}
          strokeWidth="14"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.6s ease, stroke 0.3s ease" }}
        />
        <text x="100" y="85" textAnchor="middle" fontSize="34" fontWeight="700" fill="#e8ecf1">
          {clamped}
        </text>
      </svg>
      <div style={{ color: "#9aa3af", fontSize: 13, marginTop: -6 }}>{label}</div>
    </div>
  );
}
