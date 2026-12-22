"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Eye, FileText, Film, FolderOpen, Image as ImageIcon, Music, RefreshCw, X } from "lucide-react";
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

const viewable = (f: OutFile) =>
  IMG.includes(f.ext) || VID.includes(f.ext) || AUD.includes(f.ext) || f.ext === "pdf" || TEXTY.includes(f.ext);

/** Çıktılar: 03_OUTBOX_AJAN + 06_MEDYA_VE_VERI — web, sunum, rapor, görsel, video, ses tek yerde.
 *  Tıkla → büyük önizle · sağ tık → Önizle/İçerik/İndir menüsü · her kartta İndir. */
export function OutputsView({ onOpenFile }: { onOpenFile: (root: "DOC" | "SYSTEM", rel: string) => void }) {
  const [files, setFiles] = useState<OutFile[]>([]);
  const [err, setErr] = useState("");
  const [preview, setPreview] = useState<OutFile | null>(null);
  const [previewText, setPreviewText] = useState("");
  const [menu, setMenu] = useState<{ x: number; y: number; f: OutFile } | null>(null);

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

  const src = (rel: string) =>
    `/api/ho/file?root=DOC&rel=${encodeURIComponent(rel)}&raw=1&token=${encodeURIComponent(ownerToken())}`;
  const dl = (rel: string) => `${src(rel)}&download=1`;

  // Sağ tık menüsü: dışarı tık / kaydırma / ESC kapatır
  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenu(null);
    };
    window.addEventListener("click", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("keydown", esc);
    };
  }, [menu]);

  // Önizleme modalı ESC
  useEffect(() => {
    if (!preview) return;
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreview(null);
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [preview]);

  // Metin önizleme içeriği (200 KB sınırı)
  useEffect(() => {
    if (!preview) {
      setPreviewText("");
      return;
    }
    if (!TEXTY.includes(preview.ext)) return;
    let dead = false;
    fetch(src(preview.rel))
      .then((r) => r.text())
      .then((t) => {
        if (!dead) setPreviewText(t.slice(0, 200000));
      })
      .catch(() => {
        if (!dead) setPreviewText("(icerik okunamadi)");
      });
    return () => {
      dead = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preview]);

  const download = (f: OutFile) => {
    setMenu(null);
    const a = document.createElement("a");
    a.href = dl(f.rel);
    a.download = f.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };
  const openPreview = (f: OutFile) => {
    setMenu(null);
    setPreview(f);
  };
  const openContent = (f: OutFile) => {
    setMenu(null);
    onOpenFile("DOC", f.rel);
  };

  const menuBtn =
    "flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-white/[0.09] cursor-pointer";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-base font-semibold tracking-tight text-white">Çıktılar</h2>
          <p className="text-[11px] text-slate-500">
            03_OUTBOX_AJAN ve 06_MEDYA_VE_VERI — web sayfası, sunum, rapor, görsel, video ve ses: hepsi tek yerde. Tıkla =
            önizle · sağ tık = menü · İndir = dosyayı kaydet.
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
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          Çıktılar alınamadı: {err}
        </div>
      )}
      {!err && files.length === 0 && (
        <EmptyState icon={FolderOpen} title="Henüz çıktı yok" desc="Emir sonuçları ve medya çıktıları burada listelenir." />
      )}

      <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
        {files.map((f) => {
          const isImg = IMG.includes(f.ext);
          const isVid = VID.includes(f.ext);
          const isAud = AUD.includes(f.ext);
          const isPdf = f.ext === "pdf";
          const isText = TEXTY.includes(f.ext);
          return (
            <div
              key={f.rel}
              className="flex flex-col rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5"
              onContextMenu={(e) => {
                e.preventDefault();
                setMenu({
                  x: Math.min(e.clientX, window.innerWidth - 175),
                  y: Math.min(e.clientY, window.innerHeight - 145),
                  f,
                });
              }}
            >
              {isImg && (
                <button
                  type="button"
                  onClick={() => openPreview(f)}
                  title="Büyük önizle"
                  className="mb-2 w-full cursor-zoom-in"
                >
                  <img src={src(f.rel)} alt={f.name} loading="lazy" className="h-36 w-full rounded-lg object-cover" />
                </button>
              )}
              {isVid && <video src={src(f.rel)} controls preload="metadata" className="mb-2 h-36 w-full rounded-lg bg-black" />}
              {isAud && <audio src={src(f.rel)} controls preload="metadata" className="mb-2 w-full" />}
              <div className="flex items-start gap-2">
                <span className="mt-0.5 shrink-0 text-slate-400">
                  {isImg ? (
                    <ImageIcon className="h-4 w-4" />
                  ) : isVid ? (
                    <Film className="h-4 w-4" />
                  ) : isAud ? (
                    <Music className="h-4 w-4" />
                  ) : (
                    <FileText className="h-4 w-4" />
                  )}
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
              <div className="mt-2 flex flex-wrap gap-1.5">
                {viewable(f) && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300 hover:bg-white/[0.08] cursor-pointer"
                    onClick={() => openPreview(f)}
                  >
                    <Eye className="h-3 w-3" /> Önizle
                  </button>
                )}
                {(isText || isPdf) && (
                  <button
                    type="button"
                    className="rounded border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] text-slate-300 hover:bg-white/[0.08] cursor-pointer"
                    onClick={() => openContent(f)}
                  >
                    İçerik
                  </button>
                )}
                <a
                  href={dl(f.rel)}
                  download={f.name}
                  className="inline-flex items-center gap-1 rounded border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-200 hover:bg-emerald-500/20"
                >
                  <Download className="h-3 w-3" /> İndir
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sağ tık menüsü */}
      {menu && (
        <div
          className="fixed z-[60] w-40 rounded-lg border border-white/15 bg-[#0B1220] py-1 shadow-2xl shadow-black/60"
          style={{ left: menu.x, top: menu.y }}
          onClick={(e) => e.stopPropagation()}
          onContextMenu={(e) => e.preventDefault()}
        >
          {viewable(menu.f) && (
            <button type="button" className={menuBtn} onClick={() => openPreview(menu.f)}>
              <Eye className="h-3.5 w-3.5" /> Önizle
            </button>
          )}
          {(TEXTY.includes(menu.f.ext) || menu.f.ext === "pdf") && (
            <button type="button" className={menuBtn} onClick={() => openContent(menu.f)}>
              <FileText className="h-3.5 w-3.5" /> İçerik
            </button>
          )}
          <button type="button" className={menuBtn} onClick={() => download(menu.f)}>
            <Download className="h-3.5 w-3.5" /> İndir
          </button>
        </div>
      )}

      {/* Büyük önizleme modalı */}
      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setPreview(null)}
        >
          <div
            className="ho-panel flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 shrink-0 text-indigo-300" />
                  <h3 className="font-display text-sm font-semibold text-white truncate">{preview.name}</h3>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span>{fmtSize(preview.size)}</span>
                  <span>·</span>
                  <span>{fmtDateTime(preview.mtime)}</span>
                  <span>·</span>
                  <span className="font-mono text-slate-500">{preview.rel}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <a
                  href={dl(preview.rel)}
                  download={preview.name}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 hover:bg-emerald-500/20"
                >
                  <Download className="h-3.5 w-3.5" /> İndir
                </a>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-[#05080E] p-5">
              {IMG.includes(preview.ext) && (
                <img src={src(preview.rel)} alt={preview.name} className="mx-auto max-h-[68vh] rounded-lg" />
              )}
              {VID.includes(preview.ext) && (
                <video src={src(preview.rel)} controls autoPlay className="mx-auto max-h-[68vh] w-full rounded-lg bg-black" />
              )}
              {AUD.includes(preview.ext) && (
                <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-8">
                  <Music className="h-10 w-10 text-indigo-300" />
                  <audio src={src(preview.rel)} controls autoPlay className="w-full" />
                </div>
              )}
              {preview.ext === "pdf" && (
                <iframe src={src(preview.rel)} title={preview.name} className="h-[68vh] w-full border-0 bg-white" />
              )}
              {TEXTY.includes(preview.ext) && (
                <pre className="whitespace-pre-wrap break-words font-mono text-[12px] leading-relaxed text-slate-300">
                  {previewText || "Yükleniyor..."}
                </pre>
              )}
              {!viewable(preview) && (
                <div className="flex flex-col items-center gap-3 py-10 text-center">
                  <FileText className="h-8 w-8 text-slate-500" />
                  <p className="text-xs text-slate-400">
                    Bu tür için önizleme yok ({preview.ext || "bilinmiyor"}) — dosyayı indirebilirsin.
                  </p>
                  <a
                    href={dl(preview.rel)}
                    download={preview.name}
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-200 hover:bg-emerald-500/20"
                  >
                    <Download className="h-3.5 w-3.5" /> İndir
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
