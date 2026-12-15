import { ActorSwitch, ThemeToggle } from "@/components/client";
import { PageHeader, Panel } from "@/components/ui";
import { ROUTES } from "@/lib/routes";
import { A2_CATEGORIES } from "@/lib/v99";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const writes = ROUTES.filter((r) => r.method === "POST");
  return (
    <>
      <PageHeader kicker="Yerel mod" title="Ayarlar">Rol ve tema tercihleri bu tarayıcıda saklanır. Rol seçimi yetki simülasyonudur, kimlik doğrulama değildir.</PageHeader>
      <div className="grid gap-4 xl:grid-cols-2">
        <Panel i={1} title="Aktif rol" kicker="Yetki simülasyonu">
          <ActorSwitch />
          <p className="mt-3 text-[13px] text-[var(--muted)]">Sunucu her istekte rol kontrolü yapar: A2 kararı yalnızca OZKAN, 1. Kapı yalnızca HERMES, Vault yazımı ve .bak yalnızca BIRIM-05. HERMES “OPENCODE GEREKIYOR” diyemez.</p>
          <p className="mt-2 rounded-xl border border-[var(--warn)] p-3 text-[12.5px] text-[var(--warn)]">Güvenlik notu: Bu sürümde oturum/parola yoktur (TODO: Auth.js + rol claim). Yalnızca 127.0.0.1 üzerinde çalıştırın.</p>
        </Panel>
        <Panel i={2} title="Görünüm" kicker="Tema">
          <div className="flex items-center gap-3"><ThemeToggle /><span className="text-[13px] text-[var(--muted)]">Koyu varsayılan; açık tema sıcak kâğıt tonudur. Hareket azaltma tercihine saygı duyulur.</span></div>
        </Panel>
        <Panel i={3} title="A2 kategorileri" kicker="OZKAN nihai onayı">
          <ul className="grid gap-1.5 text-[13.5px]">{Object.entries(A2_CATEGORIES).map(([k, v]) => (<li key={k} className="flex gap-2"><span className="text-[var(--accent)]" aria-hidden>◆</span>{v}<span className="font-mono-ui ml-auto text-[11px] text-[var(--faint)]">{k}</span></li>))}</ul>
        </Panel>
        <Panel i={4} title="Yazma uçları ve izinli roller" kicker="Yetki matrisi">
          <div className="scroll-x"><table className="tbl"><thead><tr><th>Uç</th><th>Roller</th></tr></thead><tbody>{writes.map((r) => (<tr key={r.path}><td className="font-mono-ui text-[11.5px]">POST /v99{r.path}</td><td className="text-[12.5px]">{r.roles}</td></tr>))}</tbody></table></div>
        </Panel>
      </div>
    </>
  );
}
