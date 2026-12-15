import Link from "next/link";
import Console from "@/components/Console";
import SetupFiles from "@/components/SetupFiles";
import Report from "@/components/Report";
import { db } from "@/db";
import { testRuns } from "@/db/schema";
import { desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

const META: [string, string][] = [
  ["Isletme", "TozEcoSolutions"],
  ["Marka / Sistem", "HypeOrbit V11 Hibrit"],
  ["Hazirlayan", "@TozSolutions"],
  ["Nihai otorite", "OZKAN"],
  ["Tarih", "2026-12-13"],
  ["Calisma ortami", "Windows 11 Pro / ASCII / TR"],
];

const PHASES = [
  { id: "ADIM-0", label: "Sanal simulasyon", note: "V-TEST-01..07" },
  { id: "FAZ-1", label: "Klasor agaci", note: "MONSTER + TOZ-GAMER" },
  { id: "FAZ-2", label: "Broker + Sentinel", note: "audit / STOP" },
  { id: "FAZ-3", label: "Model + MCP + Skill", note: "HERMES / OPENCODE" },
  { id: "FAZ-4", label: "Dashboard / WebUI", note: "4 ekran" },
  { id: "FAZ-5", label: "Gamer worker", note: "E:\\LOCAL" },
  { id: "FAZ-6", label: "Canli final test", note: "TEST-01..07" },
];

function OrbitMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="9" fill="currentColor" />
      <ellipse
        cx="32"
        cy="32"
        rx="27"
        ry="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        transform="rotate(-28 32 32)"
      />
      <ellipse
        cx="32"
        cy="32"
        rx="27"
        ry="13"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        opacity="0.55"
        transform="rotate(38 32 32)"
      />
      <circle cx="55" cy="20" r="4.5" fill="currentColor" />
    </svg>
  );
}

export default async function Home() {
  const last = await db
    .select()
    .from(testRuns)
    .orderBy(desc(testRuns.id))
    .limit(100);
  const runId = last[0]?.runId ?? null;
  const tests = runId ? last.filter((t) => t.runId === runId) : [];
  const failed = tests.filter((t) => t.status === "FAIL").length;
  const adim0: "PASS" | "FAIL" | "WAIT" =
    tests.length === 0 ? "WAIT" : failed === 0 ? "PASS" : "FAIL";

  const gateTone = (s: "PASS" | "FAIL" | "WAIT") =>
    s === "PASS"
      ? "led-pass"
      : s === "FAIL"
        ? "led-fail"
        : "led-on";

  return (
    <div className="min-h-screen">
      {/* ---------- SABIT FAZ KAPI RAYI ---------- */}
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-[80px] flex-col items-center justify-between border-r border-rule bg-paper-2/80 py-6 backdrop-blur xl:flex">
        <Link href="#top" className="text-ink transition-colors hover:text-signal-deep">
          <OrbitMark className="h-9 w-9" />
        </Link>

        <ul className="flex flex-col items-center gap-5">
          {PHASES.map((p, i) => {
            const s = i === 0 ? adim0 : "WAIT";
            return (
              <li key={p.id} className="group relative flex flex-col items-center gap-1.5">
                <span className={`led ${gateTone(s)}`} />
                <span className="font-mono text-[10px] font-600 tracking-[0.1em] text-ink">
                  {i === 0 ? "A0" : `F${i}`}
                </span>
                <span className="pointer-events-none absolute left-[64px] top-0 z-50 hidden whitespace-nowrap border border-ink bg-paper px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] group-hover:block">
                  {p.id} - {p.label} - {s === "WAIT" ? "BEKLEMEDE" : s}
                </span>
              </li>
            );
          })}
        </ul>

        <nav className="flex flex-col items-center gap-4">
          {[
            ["#konsol", "KONSOL"],
            ["#dosyalar", "DOSYA"],
            ["#rapor", "RAPOR"],
          ].map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-soft transition-colors hover:text-signal-deep"
              style={{ writingMode: "vertical-rl" }}
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>

      <div className="xl:ml-[80px]">
        {/* ---------- HERO ---------- */}
        <header id="top" className="relative isolate overflow-hidden bg-bezel">
          <img
            src="images/rack-console.jpg"
            alt="Rack'e vidalanmis kontrol konsolu, kehribar gosterge lambalari"
            className="absolute inset-0 h-full w-full object-cover object-center opacity-80"
          />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,#0e1012_18%,rgba(14,16,18,0.86)_48%,rgba(14,16,18,0.35)_100%)]" />
          <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.16)_0px,rgba(0,0,0,0.16)_1px,transparent_1px,transparent_4px)] opacity-60" />

          <div className="relative mx-auto flex min-h-[86vh] w-full max-w-[1180px] flex-col justify-between px-5 py-8 md:px-8 md:py-12">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <OrbitMark className="h-7 w-7 text-signal" />
                <span className="kicker text-[#cfc7b6]">
                  TozEcoSolutions / Otonom Ofis Mimarisi
                </span>
              </div>
              <span className="kicker border border-[#4a4f55] px-3 py-1.5 text-[#cfc7b6]">
                V11 Hibrit - Faz Kilitleli Kurulum
              </span>
            </div>

            <div className="max-w-[900px]">
              <p className="kicker mb-4 text-signal">
                Master_V11 - Otonom Kodlayici &amp; Kurulum Muhendisi Protokolu
              </p>
              <h1 className="display text-[#f1ede3] text-[clamp(52px,13vw,168px)]">
                Hype
                <br />
                Orbit
              </h1>
              <p className="serif-note mt-5 max-w-[640px] text-[20px] leading-snug text-[#ded6c7] md:text-[26px]">
                Sanal simulasyon dongusunden gecen, broker ile yazan, sentinel ile
                duran; iki kademeli medya uretimini insan onayiyla yuran hibrit
                ofis.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#konsol" className="btn btn-amber">
                  Canli Konsolu Ac
                </a>
                <a href="#rapor" className="btn btn-ghost-dark">
                  Test &amp; Rapor
                </a>
                <a href="#dosyalar" className="btn btn-ghost-dark">
                  Kurulum Dosyalari
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-px border border-[#34383d] bg-[#34383d] md:grid-cols-4">
              {[
                ["Sanal test", `${tests.length ? `${tests.length - failed}/${tests.length}` : "0/7"}`],
                ["Kritik hata", `${failed}`],
                ["Klasor hedefi", "57"],
                ["Kanit dosyasi", "SHA-256"],
              ].map(([k, v]) => (
                <div key={k} className="bg-[#0e1012]/92 px-4 py-3">
                  <div className="kicker text-[#7d838a]">{k}</div>
                  <div className="mt-1 font-mono text-[16px] text-signal">{v}</div>
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* ---------- KIMLIK BLOKU ---------- */}
        <section className="border-b border-rule bg-paper-2/60">
          <div className="mx-auto grid w-full max-w-[1180px] gap-px bg-rule px-0 sm:grid-cols-2 lg:grid-cols-3">
            {META.map(([k, v]) => (
              <div key={k} className="bg-paper px-5 py-4 md:px-8">
                <div className="kicker text-ink-soft">{k}</div>
                <div className="mt-1 font-display text-[15px] font-700 uppercase tracking-[-0.01em]">
                  {v}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- FAZ KAPILARI ---------- */}
        <section className="mx-auto w-full max-w-[1180px] px-5 py-12 md:px-8">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
            <div>
              <span className="kicker text-signal-deep">Faz-kilitli protokol</span>
              <h2 className="display mt-2 text-[30px] md:text-[40px]">
                Kapi Durumu
              </h2>
            </div>
            <p className="font-mono text-[11px] text-ink-soft">
              Kanit olmadan kapi acilmaz - her faz PASS olmadan sonrakine gecilmez
            </p>
          </div>

          <ol className="grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-4">
            {PHASES.map((p, i) => {
              const s = i === 0 ? adim0 : "WAIT";
              return (
                <li key={p.id} className="bg-paper p-4">
                  <div className="flex items-center gap-2">
                    <span className={`led ${gateTone(s)}`} />
                    <span className="font-mono text-[11px] font-600 tracking-[0.12em]">
                      {p.id}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-[15px] font-800 uppercase leading-tight">
                    {p.label}
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-ink-soft">
                    {p.note}
                  </div>
                  <div
                    className={`mt-3 inline-block border px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                      s === "PASS"
                        ? "border-pass text-pass"
                        : s === "FAIL"
                          ? "border-stop text-stop"
                          : "border-signal-deep text-signal-deep"
                    }`}
                  >
                    {s === "WAIT" ? "Beklemede - OZKAN onayi" : s}
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rule-box p-4">
              <div className="kicker text-signal-deep">Ne yapildi</div>
              <p className="mt-2 text-[13px] leading-relaxed">
                ADIM 0 kapsaminda tum yapilandirma dosyalari, Broker/karantina/
                param_lock motoru, kuyruk durum makinesi, 4 ekranli dashboard,
                sentinel STOP ve haftalik defter/Cuma akisi izole sandbox ortamda
                uretildi.
              </p>
            </div>
            <div className="rule-box p-4">
              <div className="kicker text-signal-deep">Ne test edildi</div>
              <p className="mt-2 text-[13px] leading-relaxed">
                V-TEST-01..07 - emir zinciri, offline kuyruk, iki kademeli
                uretim, prompt injection karantinasi, desktop yazma siniri,
                Cuma/Vault/Graphify akisi ve STOP kill-switch.
              </p>
            </div>
            <div className="rule-box p-4">
              <div className="kicker text-stop">Ne yapilmadi</div>
              <p className="mt-2 text-[13px] leading-relaxed">
                Canli kok dizinlere (C:\, D:\, E:\) YAZMA YAPILMADI. Ag/ping,
                disk, API anahtari ve gercek GPU servisleri bu ortamda
                dogrulanamadi - detay raporunda.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- KONSOL ---------- */}
        <section id="konsol" className="scroll-mt-24 bg-paper-2/50 py-12">
          <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
              <div>
                <span className="kicker text-signal-deep">Faz 4 - Etkilesimli WebUI</span>
                <h2 className="display mt-2 text-[30px] md:text-[40px]">
                  Canli Komuta Konsolu
                </h2>
              </div>
              <p className="font-mono text-[11px] text-ink-soft">
                [1] Gorev/Emir · [2] Onay Kuyrugu · [3] Gamer &amp; Kuyruk · [4]
                Log/Kanit + STOP
              </p>
            </div>

            <div className="rack p-2 md:p-3">
              <Console />
            </div>
          </div>
        </section>

        {/* ---------- KURULUM DOSYALARI ---------- */}
        <section className="mx-auto w-full max-w-[1180px] px-5 py-14 md:px-8">
          <SetupFiles />
        </section>

        {/* ---------- RAPOR ---------- */}
        <section className="border-t border-rule bg-paper-2/40 py-14">
          <div className="mx-auto w-full max-w-[1180px] px-5 md:px-8">
            <Report />
          </div>
        </section>

        {/* ---------- FOOTER ---------- */}
        <footer className="bg-bezel px-5 py-10 text-[#cfc7b6] md:px-8">
          <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="flex items-start gap-4">
              <OrbitMark className="h-10 w-10 text-signal" />
              <div>
                <div className="display text-[24px] text-[#f1ede3]">
                  HypeOrbit V11
                </div>
                <p className="mt-1 max-w-md font-mono text-[11px] leading-relaxed text-[#7d838a]">
                  TozEcoSolutions otonom ofis mimarisi. Sanal dogrulama raporu:
                  D:\HYPEORBIT_Doc\08_ARSIV_KANIT\KANIT_SANAL_SIMULASYON_V11.txt
                </p>
              </div>
            </div>
            <div className="font-mono text-[11px] leading-relaxed text-[#7d838a]">
              <div>
                Hazirlayan: <span className="text-signal">@TozSolutions</span>
              </div>
              <div>
                Nihai otorite: <span className="text-signal">OZKAN</span>
              </div>
              <div>Ortam: izole sandbox - canli kopyalara YAZMA YOK</div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
