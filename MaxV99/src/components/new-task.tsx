"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

export function NewTaskForm({ units }: { units: { id: string; name: string }[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [unitId, setUnitId] = useState(units[0]?.id ?? "BIRIM-01");
  const [priority, setPriority] = useState("NORMAL");
  const [a2, setA2] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) {
      setError("Görev başlığı zorunlu.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, unitId, priority, requiresA2: a2 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.detail ?? data.error ?? "Kayıt başarısız");
        return;
      }
      setTitle("");
      setA2(false);
      setOpen(false);
      router.refresh();
    } catch {
      setError("Bağlantı hatası");
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-sm border border-teal/50 bg-teal/10 px-4 py-2.5 font-mono text-[11px] tracking-wider text-teal uppercase transition-colors hover:bg-teal/20"
      >
        <Plus size={14} /> Görev Ata
      </button>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="panel w-full max-w-xl p-4 lg:w-[420px]"
      aria-label="Yeni görev"
    >
      <div className="label mb-3">HERMES · POST /v99/orchestrator/tasks</div>

      <label className="label mb-1 block" htmlFor="nt-title">
        Görev başlığı
      </label>
      <input
        id="nt-title"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="ör. Lansman sayfası SEO/GEO denetimi"
        className="mb-3 w-full rounded-sm px-3 py-2 text-[13px]"
      />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label mb-1 block" htmlFor="nt-unit">
            Birim
          </label>
          <select
            id="nt-unit"
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            className="w-full rounded-sm px-2 py-2 font-mono text-[11px]"
          >
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.id}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label mb-1 block" htmlFor="nt-prio">
            Öncelik
          </label>
          <select
            id="nt-prio"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-sm px-2 py-2 font-mono text-[11px]"
          >
            {["KRITIK", "YUKSEK", "NORMAL", "DUSUK"].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="mt-3 flex items-center gap-2 text-[12.5px] text-muted">
        <input
          type="checkbox"
          checked={a2}
          onChange={(e) => setA2(e.target.checked)}
          className="h-3.5 w-3.5 accent-[#F2A93B]"
        />
        A2 onay kapısı aç (dış yayın, ödeme, deploy, ilk müşteri iletişimi…)
      </label>

      {error && (
        <p className="mt-3 border border-u05/50 bg-u05/10 px-2 py-1.5 font-mono text-[11px] text-u05">
          {error}
        </p>
      )}

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          disabled={busy}
          className="flex-1 rounded-sm bg-teal px-4 py-2 font-mono text-[11px] font-semibold tracking-wider text-ink uppercase transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? "Gönderiliyor…" : "Oluştur ve Ata"}
        </button>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-sm border border-line2 px-4 py-2 font-mono text-[11px] tracking-wider text-muted uppercase hover:text-text"
        >
          Vazgeç
        </button>
      </div>
    </form>
  );
}
