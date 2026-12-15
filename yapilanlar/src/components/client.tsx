"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { ACTORS } from "@/lib/v99";

/* ------------------------------ Navigasyon ------------------------------ */

const NAV: Array<{ group?: string; href: string; label: string; glyph: string }> = [
  { group: "Komuta", href: "/", label: "Komuta Merkezi", glyph: "◎" },
  { href: "/gorevler", label: "Görevler", glyph: "▤" },
  { href: "/ajanlar", label: "Ajanlar", glyph: "◈" },
  { href: "/onaylar", label: "Onay Merkezi", glyph: "✓" },
  { group: "Bilgi", href: "/defterler", label: "Defter & Cuma", glyph: "▦" },
  { href: "/vault", label: "Vault & Graf", glyph: "❖" },
  { group: "Operasyon", href: "/musteri", label: "Müşteri & İş", glyph: "☰" },
  { href: "/gpu", label: "GPU Üssü", glyph: "▲" },
  { href: "/sentinel", label: "Sentinel", glyph: "⛨" },
  { group: "Sistem", href: "/aktivite", label: "Aktivite & Denetim", glyph: "≋" },
  { href: "/saglik", label: "Sistem Sağlığı", glyph: "♥" },
  { href: "/ayarlar", label: "Ayarlar", glyph: "⚙" },
  { href: "/dokuman", label: "Doküman & API", glyph: "❯" },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav className="rail" aria-label="Ana gezinme">
      <Link href="/" className="brand mb-3 flex items-center gap-3 px-2 py-1">
        <svg width="34" height="34" viewBox="0 0 40 40" aria-hidden>
          <circle cx="20" cy="20" r="6" fill="var(--accent)" />
          <ellipse cx="20" cy="20" rx="17" ry="7" fill="none" stroke="var(--text)" strokeOpacity=".6" transform="rotate(-25 20 20)" />
          <circle cx="34" cy="13" r="2.6" fill="#a98bff" />
        </svg>
        <div>
          <div className="font-display text-[17px] font-bold leading-none">HypeOrbit</div>
          <div className="font-mono-ui mt-1 text-[10px] tracking-[.18em] text-[var(--faint)]">V99 · TOZECO</div>
        </div>
      </Link>
      {NAV.map((n) => {
        const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
        return (
          <div key={n.href} style={{ display: "contents" }}>
            {n.group && <div className="nav-group">{n.group}</div>}
            <Link href={n.href} className="nav-link" aria-current={active ? "page" : undefined}>
              <span className="nav-glyph" aria-hidden>{n.glyph}</span>
              <span>{n.label}</span>
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

/* ------------------------- Aktif rol + tema ------------------------- */

function getCookie(name: string) {
  return document.cookie.split("; ").find((c) => c.startsWith(name + "="))?.split("=")[1];
}

export function ActorSwitch({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [actor, setActor] = useState<string>("OZKAN");
  useEffect(() => {
    const t = setTimeout(() => setActor(getCookie("ho_actor") ?? "OZKAN"), 0);
    return () => clearTimeout(t);
  }, []);
  return (
    <label className="f" style={{ gridAutoFlow: compact ? "column" : undefined, alignItems: "center" }}>
      <span className={compact ? "sr-only" : ""}>Aktif rol (yetki simülasyonu)</span>
      <select
        className="input"
        style={{ width: compact ? 150 : undefined, padding: compact ? "5px 8px" : undefined }}
        value={actor}
        aria-label="Aktif rol"
        onChange={(e) => {
          document.cookie = `ho_actor=${e.target.value}; path=/; max-age=31536000; samesite=lax`;
          setActor(e.target.value);
          router.refresh();
        }}
      >
        {ACTORS.map((a) => (
          <option key={a} value={a}>{a}</option>
        ))}
      </select>
    </label>
  );
}

export function ThemeToggle() {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    const t = setTimeout(() => setTheme(document.documentElement.dataset.theme ?? "dark"), 0);
    return () => clearTimeout(t);
  }, []);
  return (
    <button
      className="btn btn-sm"
      aria-label={`Tema: ${theme === "dark" ? "koyu" : "açık"}. Değiştir`}
      onClick={() => {
        const next = theme === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        localStorage.setItem("ho_theme", next);
        setTheme(next);
      }}
    >
      {theme === "dark" ? "☾ Koyu" : "☀ Açık"}
    </button>
  );
}

/* ------------------------------ API etkilesimi ------------------------------ */

type ApiResult = { ok: boolean; data?: unknown; error?: { code: string; message: string; details?: unknown } };

async function call(url: string, body: unknown, method = "POST"): Promise<ApiResult> {
  const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: method === "GET" ? undefined : JSON.stringify(body ?? {}) });
  return (await res.json().catch(() => ({ ok: false, error: { code: "BAD_RESPONSE", message: "Geçersiz yanıt" } }))) as ApiResult;
}

function Feedback({ r }: { r: ApiResult | null }) {
  if (!r) return null;
  if (r.ok) {
    const d = r.data as Record<string, unknown> | undefined;
    const extra = d && typeof d === "object" ? (d.approvalCode as string | undefined) : undefined;
    return <p role="status" className="mt-2 text-[13px] text-[var(--ok)]">✓ Tamam{extra ? ` · A2 talebi: ${extra}` : ""}</p>;
  }
  const details = r.error?.details;
  return (
    <div role="alert" className="mt-2 text-[13px] text-[var(--err)]">
      ✕ {r.error?.message} <span className="font-mono-ui opacity-70">[{r.error?.code}]</span>
      {Array.isArray(details) && details.length > 0 && (
        <ul className="ml-4 list-disc text-[12px]">
          {details.slice(0, 6).map((d, i) => (
            <li key={i}>{typeof d === "string" ? d : JSON.stringify(d)}</li>
          ))}
        </ul>
      )}
      {!Array.isArray(details) && details ? <pre className="font-mono-ui mt-1 max-h-40 overflow-auto whitespace-pre-wrap text-[11.5px] opacity-80">{JSON.stringify(details, null, 1)}</pre> : null}
    </div>
  );
}

export function ApiButton({
  url,
  body,
  label,
  variant = "",
  small = false,
  confirmText,
}: {
  url: string;
  body?: unknown;
  label: string;
  variant?: "primary" | "ok" | "danger" | "";
  small?: boolean;
  confirmText?: string;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [res, setRes] = useState<ApiResult | null>(null);
  return (
    <span className="inline-block">
      <button
        className={`btn ${variant ? "btn-" + variant : ""} ${small ? "btn-sm" : ""}`}
        disabled={pending}
        onClick={() => {
          if (confirmText && !window.confirm(confirmText)) return;
          start(async () => {
            const r = await call(url, body);
            setRes(r);
            if (r.ok) router.refresh();
          });
        }}
      >
        {pending ? "…" : label}
      </button>
      <Feedback r={res} />
    </span>
  );
}

export type Field = {
  name: string;
  label: string;
  type?: "text" | "textarea" | "lines" | "select" | "number" | "checkbox";
  options?: Array<{ value: string; label?: string }>;
  required?: boolean;
  placeholder?: string;
  full?: boolean;
  defaultValue?: string;
};

export function ApiForm({
  url,
  fields,
  submit,
  extra,
  wrapKey,
  columns = 2,
}: {
  url: string;
  fields: Field[];
  submit: string;
  extra?: Record<string, unknown>;
  wrapKey?: string;
  columns?: 1 | 2;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [res, setRes] = useState<ApiResult | null>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const fd = new FormData(form);
        const values: Record<string, unknown> = {};
        for (const f of fields) {
          const raw = fd.get(f.name);
          if (f.type === "checkbox") values[f.name] = raw === "on";
          else if (f.type === "lines") values[f.name] = String(raw ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
          else if (f.type === "number") {
            if (raw !== null && raw !== "") values[f.name] = Number(raw);
          } else if (raw !== null && String(raw).trim() !== "") values[f.name] = String(raw);
        }
        const body = wrapKey ? { ...extra, [wrapKey]: values } : { ...extra, ...values };
        start(async () => {
          const r = await call(url, body);
          setRes(r);
          if (r.ok) {
            form.reset();
            router.refresh();
          }
        });
      }}
    >
      <div className={`grid gap-3 ${columns === 2 ? "md:grid-cols-2" : ""}`}>
        {fields.map((f) => (
          <label key={f.name} className={`f ${f.full || f.type === "textarea" || f.type === "lines" ? "md:col-span-full" : ""}`}>
            <span>
              {f.label}
              {f.required && <span aria-hidden> *</span>}
            </span>
            {f.type === "textarea" || f.type === "lines" ? (
              <textarea name={f.name} className="input" rows={f.type === "lines" ? 3 : 3} required={f.required} placeholder={f.type === "lines" ? (f.placeholder ?? "Her satıra bir madde") : f.placeholder} defaultValue={f.defaultValue} />
            ) : f.type === "select" ? (
              <select name={f.name} className="input" required={f.required} defaultValue={f.defaultValue}>
                {!f.required && <option value="">—</option>}
                {f.options?.map((o) => (
                  <option key={o.value} value={o.value}>{o.label ?? o.value}</option>
                ))}
              </select>
            ) : f.type === "checkbox" ? (
              <input name={f.name} type="checkbox" className="h-5 w-5" />
            ) : (
              <input name={f.name} type={f.type === "number" ? "number" : "text"} className="input" required={f.required} placeholder={f.placeholder} defaultValue={f.defaultValue} />
            )}
          </label>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button className="btn btn-primary" disabled={pending}>{pending ? "Gönderiliyor…" : submit}</button>
      </div>
      <Feedback r={res} />
    </form>
  );
}
