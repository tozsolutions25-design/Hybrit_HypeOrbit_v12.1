import { DOC_SECTIONS, DocsContent } from "@/lib/docs";
import { PageHead } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function DocsPage() {
  return (
    <div>
      <div className="relative mb-6 overflow-hidden border border-line">
        <img
          src="images/flightplan.jpg"
          alt="Mühendislik uçuş planı çizelgesi"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/90 to-ink/50" />
        <div className="relative px-5 py-7 md:px-8">
          <PageHead
            channel="BÖLÜM 01–16 · TEKNİK MİMARİ DOKÜMANI"
            title="HypeOrbit_V99 sistem dokümantasyonu"
            description="Genel değerlendirme, varsayımlar, stack, mimari, klasör yapısı, Windows 11 kurulumu, backend uçları, frontend tasarımı, ajan akışı, test, güvenlik, riskler ve kalite puanı — tek belgede."
            right={
              <div className="panel px-4 py-3">
                <div className="label">Belge durumu</div>
                <div className="mt-1 font-mono text-[11.5px] text-amber">
                  OWNER_REVIEW_V99
                </div>
                <div className="label mt-2">Nihai onay</div>
                <div className="mt-0.5 font-mono text-[11.5px] text-text">
                  OZKAN (A2)
                </div>
              </div>
            }
          />
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Yapışkan içindekiler */}
        <nav
          aria-label="İçindekiler"
          className="lg:sticky lg:top-[64px] lg:self-start"
        >
          <div className="label mb-3 border-b border-line pb-2">
            İÇİNDEKİLER
          </div>
          <ol className="flex gap-x-4 gap-y-1 overflow-x-auto pb-2 lg:block lg:overflow-visible lg:pb-0">
            {DOC_SECTIONS.map((s) => (
              <li key={s.id} className="shrink-0 lg:shrink">
                <a
                  href={`#${s.id}`}
                  className="flex items-baseline gap-2 py-1 text-[12.5px] text-muted transition-colors hover:text-teal"
                >
                  <span className="font-mono text-[10px] text-teal/70">
                    {s.n}
                  </span>
                  <span className="whitespace-nowrap lg:whitespace-normal">
                    {s.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <article className="min-w-0">
          <DocsContent />
        </article>
      </div>
    </div>
  );
}
