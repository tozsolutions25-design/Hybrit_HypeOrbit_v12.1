import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const FILES: { name: string; target: string; role: string }[] = [
  {
    name: "config_master.json",
    target: "C:\\HYPEORBIT_System\\core\\config_master.json",
    role: "Sistem kimligi, cihazlar, broker yazma/kilit listesi, kuyruk durumlari, kill-switch",
  },
  {
    name: "router_config.json",
    target: "C:\\HYPEORBIT_System\\models_router\\router_config.json",
    role: "Model rotalama: NVIDIA NIM/Nemotron, derin muhakeme, yerel GPU (E:\\LOCAL)",
  },
  {
    name: "mcp_registry.json",
    target: "C:\\HYPEORBIT_System\\mcp\\mcp_registry.json",
    role: "Ortak MCP sunucu kaydi + erisim modlari (Desktop salt-okunur)",
  },
  {
    name: "registry_skills.json",
    target: "C:\\HYPEORBIT_System\\skills_shared\\registry_skills.json",
    role: "Core/custom skill kaydi, Cuma onay adaylari, OZKAN gate'leri",
  },
  {
    name: "HYPEORBIT_TREE.ps1",
    target: "MONSTER + TOZ-GAMER (koz kok dizinleri)",
    role: "Tum klasor agacini ASCII standartta olusturan PowerShell betigi (FAZ 1)",
  },
  {
    name: "env.example",
    target: "C:\\HYPEORBIT_System\\models_router\\secrets_ref\\env.example",
    role: "Gizli anahtar ISIMLERI - deger yazilmasi yasak",
  },
  {
    name: "HYPEORBIT_RUNBOOK.md",
    target: "D:\\HYPEORBIT_Doc\\90_EGITIM\\",
    role: "Sifirdan kurulum rehberi: faz sirasi, 7 test, iki kademeli uretim, guvenlik",
  },
  {
    name: "README.md",
    target: "D:\\HYPEORBIT_Doc\\90_EGITIM\\",
    role: "Dosya gorevleri tablosu, faz sirasi ve guvenlik ozeti",
  },
];

export default function SetupFiles() {
  const root = path.join(process.cwd(), "public", "system");
  const rows = FILES.map((f) => {
    const abs = path.join(root, f.name);
    const exists = fs.existsSync(abs);
    const buf = exists ? fs.readFileSync(abs) : Buffer.alloc(0);
    return {
      ...f,
      exists,
      bytes: buf.length,
      sha: exists ? crypto.createHash("sha256").update(buf).digest("hex") : "DOGRULANAMADI",
      preview: exists ? buf.toString("utf8") : "",
    };
  });

  return (
    <section id="dosyalar" className="scroll-mt-24">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b-2 border-ink pb-3">
        <div>
          <span className="kicker text-signal-deep">EKIP A - SISTEM KURULUM DOSYALARI</span>
          <h2 className="display mt-2 text-[34px] md:text-[46px]">
            Kanonik Yapilandirma
          </h2>
        </div>
        <p className="max-w-md font-mono text-[11px] leading-relaxed text-ink-soft">
          Bu dosyalar canli kurulumda (FAZ 1-FAZ 6) hedef dizinlere kopyalanir,
          calistirilir ve her biri icin SHA-256 ozeti KANIT dosyasina yazilir.
          Asagidaki degerler bu ortamda hesaplanmistir.
        </p>
      </div>

      <div className="rule-box overflow-x-auto">
        <table className="ledger min-w-[820px]">
          <thead>
            <tr>
              <th className="w-[40px]">#</th>
              <th>Dosya</th>
              <th>Hedef dizin</th>
              <th>Gorev</th>
              <th className="w-[70px]">Bayt</th>
              <th className="w-[300px]">SHA-256</th>
              <th className="w-[90px]">Indir</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name}>
                <td className="text-ink-soft">{String(i + 1).padStart(2, "0")}</td>
                <td className="font-600">{r.name}</td>
                <td className="text-[11px] text-ink-soft">{r.target}</td>
                <td className="max-w-[320px] text-[11px] leading-snug">{r.role}</td>
                <td>{r.bytes}</td>
                <td className="hash">{r.sha}</td>
                <td>
                  <a
                    className="underline decoration-signal underline-offset-4 hover:text-signal-deep"
                    href={`system/${r.name}`}
                    download
                  >
                    kaydet
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {rows
          .filter((r) => r.exists)
          .map((r) => (
            <details key={r.name} className="rule-box group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3">
                <span className="font-display text-[13px] font-800 uppercase tracking-[0.04em]">
                  {r.name}
                </span>
                <span className="kicker text-ink-soft group-open:hidden">
                  icerigi goruntule +
                </span>
                <span className="kicker hidden text-ink-soft group-open:inline">
                  kapat -
                </span>
              </summary>
              <pre className="max-h-80 overflow-auto border-t border-rule bg-[#16181b] p-4 font-mono text-[11px] leading-relaxed text-[#c9c2b6]">
                {r.preview.slice(0, 6000)}
                {r.preview.length > 6000 ? "\n... (kesildi)" : ""}
              </pre>
            </details>
          ))}
      </div>
    </section>
  );
}
