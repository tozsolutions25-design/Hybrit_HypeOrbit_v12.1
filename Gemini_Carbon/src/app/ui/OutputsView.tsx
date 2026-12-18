"use client";

import { useCallback, useEffect, useState } from "react";
import { FileText, Film, FolderOpen, Image as ImageIcon, Music, RefreshCw } from "lucide-react";
import { api, ownerToken } from "./api";
import { EmptyState } from "./primitives";
import { fmtDateTime } from "./theme";

type OutFile = { rel: string; name: string; size: number; mtime: string; ext: string; zone: string };

const IMG = ["png", "jpg", "jpeg", "webp", "gif", "svg"];
const VID = ["mp4", "webm", "mov"];
const AUD = ["mp3", "wav", "ogg", "m4a", "aac", "flac"];
const TEXTY = ["txt", "md", "json", "csv", "log", "html", "htm", "xml", "yml", "yaml"];

function fmtSize(b: number) {
  if (b > 1048576) return `${(b / 1048576).toFixed(1)} MB`;
  if (b > 1024) return `${Math.round(b / 1024)} KB`;
  return `${b} B`;
}

/** Çıktılar: 03_OUTBOX_AJAN + 06_MEDYA_VE_VERI — web, sunum, rapor, görsel, video, ses tek yerde. */
export function OutputsView({ onOpenFile }: { onOpenFile: (root: "DOC" | "SYSTEM", rel: string) => void }) {
  const [files, setFiles] = useState<OutFile[]>([]);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api("outputs");
      setFiles(d.files ?? []);
      setErr("");
    } catch (e) {
      setErr((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [load]);

  const src = (rel: string) => `/api/ho/file?root=DOC&rel=${encodeURIComponent(rel)}&raw=1&token=${encodeURIComponent(ownerToken())}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-white">Çıktılar</h2>
          <p className="text-[11px] text-slate-500">
            03_OUTBOX_AJAN ve 06_MEDYA_VE_VERI — web sayfası, sunum, rapor, görsel, video ve ses: hepsi tek yerde.
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08] cursor-pointer"
          onClick={load}
        >
          <RefreshCw className="h-3.5 w-3.5" /> Yenile
        </button>
      </div>

      {err && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">Çıktılar alınamadı: {err}</div>
      )}
      {!err && files.length === 0 && <EmptyState icon={FolderOpen} title="Henüz çıktı yok" desc="Emir sonuçları ve medya çıktıları burada listelenir." />}

      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {files.map((f) => {
          const isImg = IMG.includes(f.ext);
          const isVid = VID.includes(f.ext);
          const isAud = AUD.includes(f.ext);
          const isPdf = f.ext === "pdf";
          const isText = TEXTY.includes(f.ext);
          return (
            <div key={f.rel} className="flex flex-col rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5">
              {isImg && <img src={src(f.rel)} alt={f.name} loading="lazy" className="mb-2 h-36 w-full rounded-lg object-cover" />}
              {isVid && <video src={src(f.rel)} controls preload="metadata" className="mb-2 h-36 w-full rounded-lg bg-black" />}
              {isAud && <audio src={src(f.rel)} controls preload="metadata" className="mb-2 w-full" />}
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 text-slate-400">
                  {isImg ? <ImageIcon className="h-4 w-4" /> : isVid ? <Film className="h-4 w-4" /> : isAud ? <Music className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-slate-200" title={f.name}>
                    {f.name}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    {fmtSize(f.size)} · {fmtDateTime(f.mtime)} · {f.zone === "03_OUTBOX_AJAN" ? "Taslak" : "Medya"}
                  </p>
                </div>
              </div>
              <div className="mt-2 flex gap-1.5">
                {isPdf && (
                  <a
                    href={src(f.rel)}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300 hover:bg-white/[0.08]"
                  >
                    Aç
                  </a>
                )}
                {(isText || isPdf) && (
                  <button
                    type="button"
                    className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300 hover:bg-white/[0.08] cursor-pointer"
                    onClick={() => onOpenFile("DOC", f.rel)}
                  >
                    İçerik
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
