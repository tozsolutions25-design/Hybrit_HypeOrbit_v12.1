import Link from "next/link";
import type { AgentLoad } from "@/lib/queries";
import { UNIT_CODES, UNIT_META, type UnitCode } from "@/lib/v99";

const POS: Record<string, [number, number]> = {
  OZKAN: [380, 46],
  HERMES: [380, 250],
  "BIRIM-01": [120, 168],
  "BIRIM-02": [640, 168],
  "BIRIM-03": [120, 352],
  "BIRIM-04": [640, 352],
  "BIRIM-05": [380, 468],
};

const STATE_LABEL: Record<string, string> = { HALTED: "DUR", BUSY: "çalışıyor", QUEUED: "kuyrukta", IDLE: "boşta", ONLINE: "" };

/** Graphify hiyerarsisi: OZKAN -> HERMES -> 5 birim; BIRIM-05 diger 4'une koruma cizgisi. OPENCODE dugumu yok. */
export function Orbit({ load }: { load: AgentLoad[] }) {
  const by = Object.fromEntries(load.map((l) => [l.agent.code, l]));
  return (
    <svg viewBox="0 0 760 520" className="h-auto w-full" role="img" aria-label="Organizasyon haritası: OZKAN, HERMES ve beş uzman birim">
      <defs>
        <radialGradient id="core" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffcf5a" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffcf5a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="380" cy="250" r="120" fill="url(#core)" />
      <g className="orbit-spin">
        <circle cx="380" cy="250" r="150" fill="none" stroke="var(--line-strong)" strokeDasharray="2 7" />
        <circle cx="530" cy="250" r="4" fill="var(--accent)" />
      </g>
      <g className="orbit-spin-rev">
        <circle cx="380" cy="250" r="215" fill="none" stroke="var(--line)" strokeDasharray="1 9" />
        <circle cx="380" cy="35" r="3" fill="#a98bff" />
        <circle cx="595" cy="250" r="3" fill="#35d4ff" />
      </g>

      {/* OZKAN -> HERMES */}
      <line x1="380" y1="80" x2="380" y2="218" stroke="var(--accent)" strokeWidth="1.5" />
      <text x="392" y="150" fontSize="10" fill="var(--faint)" className="font-mono-ui">A2 · nihai onay</text>

      {/* HERMES -> birimler */}
      {UNIT_CODES.map((u) => {
        const [x, y] = POS[u];
        return <line key={u} x1="380" y1="250" x2={x} y2={y} stroke={UNIT_META[u].color} strokeOpacity=".75" strokeWidth="1.4" className="edge-flow" />;
      })}

      {/* BIRIM-05 koruma baglari */}
      {(["BIRIM-03", "BIRIM-04"] as const).map((u) => (
        <line key={u} x1="380" y1="468" x2={POS[u][0]} y2={POS[u][1]} stroke="#a98bff" strokeOpacity=".5" strokeDasharray="1 5" strokeWidth="1" />
      ))}
      <path d="M380 468 Q 20 420 120 168" fill="none" stroke="#a98bff" strokeOpacity=".4" strokeDasharray="1 5" />
      <path d="M380 468 Q 740 420 640 168" fill="none" stroke="#a98bff" strokeOpacity=".4" strokeDasharray="1 5" />

      {/* OZKAN */}
      <g>
        <circle cx={POS.OZKAN[0]} cy={POS.OZKAN[1]} r="30" fill="var(--panel-solid)" stroke="var(--text)" strokeWidth="1.5" />
        <text x="380" y="50" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)" className="font-mono-ui">OZKAN</text>
        <text x="425" y="40" fontSize="10" fill="var(--faint)" className="font-mono-ui">A2 · insan</text>
      </g>

      {/* HERMES */}
      <g>
        <circle cx="380" cy="250" r="44" fill="var(--panel-solid)" stroke="var(--accent)" strokeWidth="2" className="node-breathe" />
        <text x="380" y="248" textAnchor="middle" fontSize="14" fontWeight="800" fill="var(--accent)" className="font-display">HERMES</text>
        <text x="380" y="264" textAnchor="middle" fontSize="9.5" fill="var(--muted)" className="font-mono-ui">CEO · A1</text>
      </g>

      {/* Birimler */}
      {UNIT_CODES.map((u) => {
        const [x, y] = POS[u];
        const m = UNIT_META[u as UnitCode];
        const l = by[u];
        const halted = l?.state === "HALTED";
        const below = u === "BIRIM-05";
        return (
          <Link key={u} href={`/ajanlar/${u}`} aria-label={`${u} ${m.short}`}>
            <g className="node-g">
              <circle cx={x} cy={y} r="34" fill="var(--panel-solid)" stroke={halted ? "var(--err)" : m.color} strokeWidth="2" />
              <circle cx={x} cy={y} r="40" fill="none" stroke={m.color} strokeOpacity=".25" />
              <text x={x} y={y + 5} textAnchor="middle" fontSize="16" fontWeight="800" fill={m.color} className="font-display">{m.clusterNo}</text>
              <text x={x} y={below ? y + 58 : y - 50} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="var(--text)">{m.short}</text>
              <text x={x} y={below ? y + 72 : y - 37} textAnchor="middle" fontSize="10" fill={halted ? "var(--err)" : "var(--muted)"} className="font-mono-ui">
                {l ? `${l.running} aktif · ${l.queued} bekleyen${STATE_LABEL[l.state] ? " · " + STATE_LABEL[l.state] : ""}` : ""}
              </text>
            </g>
          </Link>
        );
      })}
      <text x="380" y="508" textAnchor="middle" fontSize="9.5" fill="var(--faint)" className="font-mono-ui">noktalı mor çizgiler: Sentinel/Broker koruması</text>
    </svg>
  );
}
