import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, MonitorDown, Database, FolderOpen, Terminal, ShieldCheck, Wrench, FlaskConical, Blocks, LifeBuoy, Network, KeyRound } from 'lucide-react';
import { PageHeader } from '../components/ui';

function Code({ children }: { children: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { try { await navigator.clipboard.writeText(children); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {} };
  return (
    <div className="group relative mt-3 overflow-hidden rounded-2xl border border-slate-700 bg-[#05080f]">
      <button onClick={copy} aria-label="Komutu kopyala" className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300">{copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}{copied ? 'Kopyalandı' : 'Kopyala'}</button>
      <pre className="overflow-x-auto p-4 pr-24 font-mono text-[12.5px] leading-relaxed text-teal-100" tabIndex={0} aria-label="Kod bloğu"><code>{children}</code></pre>
    </div>
  );
}
function Section({ id, icon: Icon, title, children }: { id: string; icon: any; title: string; children: ReactNode }) {
  return (
    <motion.section id={id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} className="scroll-mt-24 rounded-3xl border border-slate-800 bg-[#0a101d] p-5 sm:p-6" aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="flex items-center gap-2.5 text-lg font-bold text-white"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/15 border border-teal-500/30 text-teal-300"><Icon className="h-5 w-5" aria-hidden /></span>{title}</h2>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-300">{children}</div>
    </motion.section>
  );
}
const TOC = [
  ['mimari','Mimari Özet'],['on-kosullar','1 · Ön Koşullar'],['depo','2 · Depoyu Al'],['env','3 · Ortam Değişkenleri'],['postgres','4 · PostgreSQL'],['vault','5 · Obsidian Vault'],['calistir','6 · Kur & Çalıştır'],['guvenlik','7 · Güvenlik'],['bakim','8 · Bakım'],['test','9 · Test & Doğrulama'],['genisletme','10 · Genişletme'],['destek','11 · Sorun Giderme'],
] as const;

export default function Docs() {
  return (
    <div>
      <PageHeader title="Windows 11 Yerel Kurulum & Bakım" desc="Bu sayfa, projeyi kendi bilgisayarınızda çalıştırmanız içindir. Komutlar bu bulut önizlemesinde çalıştırılmaz; PowerShell’de (yönetici gerekmez) sırayla uygulayın. Aynı içerik projedeki docs/ klasöründe de bulunur." />
      <nav aria-label="Kurulum içindekiler" className="mb-6 flex flex-wrap gap-2">
        {TOC.map(([id, label]) => <a key={id} href={`#${id}`} className="rounded-full border border-slate-700 bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-teal-400 hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-300">{label}</a>)}
      </nav>
      <div className="space-y-4">
        <Section id="mimari" icon={Network} title="Mimari Özet (HypeOrbit_V99)">
          <p><strong className="text-white">OZKAN (A2)</strong> nihai onay mercii · <strong className="text-white">HERMES (A1)</strong> görev koordinasyonu · <strong className="text-white">BIRIM-01</strong> içerik/medya/marka · <strong className="text-white">BIRIM-02</strong> web/SEO/SaaS · <strong className="text-white">BIRIM-03</strong> ticaret/pazarlama/büyüme/müşteri talepleri · <strong className="text-white">BIRIM-04</strong> yerel AI/GPU · <strong className="text-white">BIRIM-05</strong> teknik güvenlik/durdurma/denetim.</p>
          <Code>{`Katmanlar
┌────────────────────────────────────────────────────────┐
│  React Dashboard (bu uygulama)                         │
│  Görevler · Onay Merkezi · Ajanlar · Log · Sağlık      │
├────────────────────────────────────────────────────────┤
│  Vercel API Routes  (/api/*)  — politika katmanı       │
│  A2-only onay · max 3 retry · enum doğrulama · log     │
├────────────────────────────────────────────────────────┤
│  PostgreSQL (işlemsel + denetim)  ⇄  Obsidian Vault    │
│  tasks, approvals, agents, logs…    .md bilgi notları  │
└────────────────────────────────────────────────────────┘
Sonuç enum: PASS | FAIL | BLOCKED | REVISION_REQUIRED
          | PENDING_APPROVAL | NOT_APPLICABLE`}</Code>
          <p>İlke: <strong className="text-amber-200">Onay gerektiren dış etkili işlem, OZKAN (A2) onayı olmadan yürütülemez.</strong> HERMES/BIRIM istemci kodunda da API’de de onay veremez; karar denetim günlüğüne yazılır.</p>
        </Section>
        <Section id="on-kosullar" icon={MonitorDown} title="1 · Ön Koşullar (Windows 11)">
          <ul className="list-disc space-y-1.5 pl-5">
            <li><strong>Node.js 20 LTS+</strong> (nodejs.org) — kurulumda “Add to PATH” işaretli kalsın.</li>
            <li><strong>Git for Windows</strong> (git-scm.com).</li>
            <li><strong>PostgreSQL 16+</strong> <em>veya</em> <strong>Docker Desktop</strong> (aşağıda iki yol da var).</li>
            <li><strong>Obsidian</strong> (obsidian.md) — Vault klasörünüzü oluşturmak için.</li>
            <li>İsteğe bağlı GPU/LLM için: <strong>Ollama</strong> (ollama.com) — yoksa sistem bunu “yapılandırılmadı” gösterir, hata vermez.</li>
          </ul>
          <Code>{`node --version   # v20.x veya üzeri beklenir
npm --version
git --version
psql --version   # yalnızca native PostgreSQL yolunda gerekir`}</Code>
        </Section>
        <Section id="depo" icon={Terminal} title="2 · Depoyu Al ve Klasöre Git">
          <Code>{`# PowerShell — proje klasörünüzün üst dizininde çalıştırın
\n git clone <BU-PROJENIN-GIT-ADRESI> HypeOrbit_V99
cd HypeOrbit_V99

# Klasör yapısı (özet)
#  src/            React arayüzü
#  api/            Vercel API uçları (politika + CRUD)
#  docs/           Bu kurulum belgeleri (.md)
#  docker-compose.yml  Yerel PostgreSQL
#  .env.example    Doldurmanız gereken ortam örneği`}</Code>
        </Section>
        <Section id="env" icon={KeyRound} title="3 · Ortam Değişkenleri (.env)">
          <p><span className="font-mono text-teal-200">.env.example</span> dosyasını <span className="font-mono text-teal-200">.env</span> olarak kopyalayın ve kendi değerlerinizle doldurun. <strong className="text-white">.env dosyasını asla Git’e eklemeyin.</strong></p>
          <Code>{`Copy-Item .env.example .env
notepad .env

# .env içeriği (yerel örnek)
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<size-ozel-anahtar>
SUPABASE_SERVICE_ROLE_KEY=<yalnizca-sunucuda>
VITE_GOOGLE_CLIENT_ID=
VITE_GOOGLE_AUTH_PROXY=
OBSIDIAN_VAULT_PATH=C:\\HypeOrbit\\Vault
LOCAL_LLM_URL=http://127.0.0.1:11434

# Not: Bu bulut sürümündeki .env, Vercel/Supabase
# tarafindan saglanir. Yerelde Supabase CLI veya
# kendi PostgreSQL + PostgREST kurulumunuzla degistirin.`}</Code>
          <p>Google girişi istemiyorsanız <span className="font-mono">VITE_GOOGLE_CLIENT_ID</span> alanlarını boş bırakın; e-posta/şifre girişi çalışmaya devam eder.</p>
        </Section>
        <Section id="postgres" icon={Database} title="4 · PostgreSQL Kurulumu (İki Yol)">
          <p><strong className="text-white">Yol A — Docker (önerilen, temiz):</strong></p>
          <Code>{`# Docker Desktop calisir durumdayken proje kokunden:
docker compose up -d

# docker-compose.yml: postgres:16, DB: hypeorbit
# kullanici: hypeorbit / sifre: hypeorbit_local
# port: 5432 — proje kokundeki compose dosyasini inceleyin.`}</Code>
          <p><strong className="text-white">Yol B — Native PostgreSQL:</strong> postgresql.org’dan kurun, <span className="font-mono">postgres</span> kullanıcısıyla <span className="font-mono">hypeorbit</span> veritabanını oluşturun.</p>
          <Code>{`psql -U postgres -c "CREATE DATABASE hypeorbit;"
# Tablo semasi: projede uretilen Supabase tablolariyla ayni
# isimleri kullanin (agents, tasks, approvals, activity_logs,
# health_checks, app_settings, policies, vault_notes).
# Bulut semasinini disari aktarmak icin Supabase panelinden
# Database > Schema alabilir veya docs/MIMARI.md'deki tablo
# listesini esas alip kendi SQL'inizi yazabilirsiniz.`}</Code>
        </Section>
        <Section id="vault" icon={FolderOpen} title="5 · Obsidian Vault Kurulumu">
          <Code>{`# Vault klasorunuzu olusturun (orn. belgelerinizin altinda)
New-Item -ItemType Directory -Force C:\\HypeOrbit\\Vault

# Obsidian'i acin > "Create new vault" > C:\\HypeOrbit\\Vault
# Asagidaki klasorleri olusturun:
#   00-Inbox  10-Birimler  20-Islemler  30-Denetim  40-Sablonlar

# .env icine yolu ekleyin:
# OBSIDIAN_VAULT_PATH=C:\\HypeOrbit\\Vault`}</Code>
          <p><strong className="text-white">Ortak yaklaşım:</strong> PostgreSQL = işlemsel gerçeklik + denetim izi; Vault = insan-okunur bilgi. Dashboard’daki Vault sayfası, yerel kurulumda her notu aynı isimli <span className="font-mono">.md</span> dosyasına eşler. Bulut önizlemede bu eşleme yoktur; notlar <span className="font-mono">DB_MIRROR</span> olarak işaretlenir.</p>
        </Section>
        <Section id="calistir" icon={Terminal} title="6 · Kur, Geliştirme ve Üretim Çalıştırma">
          <Code>{`npm install

# Gelistirme (http://localhost:5173)
npm run dev

# Uretim dogrulamasi
npm run build
npm run preview

# Lint
npm run lint`}</Code>
          <p>Tarayıcıda <span className="font-mono text-teal-200">http://localhost:5173</span> açın. E-posta/şifre ile kayıt olun; <strong>onay verebilmek için OZKAN hesabınızı</strong> (ör. <span className="font-mono">ozkan@…</span>) ayrıca oluşturun — politika e-postadaki <span className="font-mono">ozkan</span> işaretini esas alır, kendi kurulumunuzda bunu rol alanıyla değiştirmeniz önerilir (bkz. Güvenlik).</p>
        </Section>
        <Section id="guvenlik" icon={ShieldCheck} title="7 · Güvenlik Sıkılaştırma">
          <ul className="list-disc space-y-1.5 pl-5">
            <li><strong>Şifreler:</strong> Güçlü ve benzersiz şifre; Windows Defender + disk şifreleme (BitLocker) açık olsun.</li>
            <li><strong>Anahtarlar:</strong> <span className="font-mono">SUPABASE_SERVICE_ROLE_KEY</span> yalnızca sunucu/API tarafında; tarayıcıya <span className="font-mono">VITE_</span> önekiyle koymayın.</li>
            <li><strong>OZKAN hesabı:</strong> Ayrı güçlü şifre + mümkünse ikinci kişiyle paylaşmayın. Rol kontrolünü e-postadan veritabanı rolüne taşımak en iyi uygulamadır.</li>
            <li><strong>Yerel ağ:</strong> PostgreSQL’i yalnızca <span className="font-mono">127.0.0.1</span>’e bağlayın; güvenlik duvarında 5432’yi dışa açmayın.</li>
            <li><strong>Dış etkili işlemler:</strong> Yeni bir entegrasyon eklerken önce <span className="font-mono">REQUIRE_APPROVAL</span> politikası tanımlayın, sonra kodu yazın.</li>
          </ul>
        </Section>
        <Section id="bakim" icon={Wrench} title="8 · Bakım (Güncelleme + Yedek)">
          <Code>{`# Guncelleme
git pull
npm install
npm run build

# Veritabani yedegi (native PostgreSQL ornegi)
pg_dump -U hypeorbit -d hypeorbit -Fc -f backup-hypeorbit.dump

# Yedegi geri yukleme (dikkat: mevcut verinin ustune yazar)
pg_restore -U hypeorbit -d hypeorbit backup-hypeorbit.dump

# Vault yedegi: C:\\HypeOrbit\\Vault klasorunu oldugu gibi kopyalayin`}</Code>
          <p>Yedekleri bilgisayarınız dışında (şifreli harici disk/bulut) saklayın ve ayda bir geri yükleme provası yapın.</p>
        </Section>
        <Section id="test" icon={FlaskConical} title="9 · Test & Doğrulama Kontrol Listesi">
          <ul className="space-y-1.5">
            <li>☐ <span className="font-mono">npm run build</span> hatasız tamamlandı.</li>
            <li>☐ OZKAN hesabıyla giriş + sıradan hesapla kayıt ayrı ayrı denendi.</li>
            <li>☐ HERMES rolünde görev oluşturuldu; birime atandığı görüldü.</li>
            <li>☐ “Onay gerekli” işaretli görev <span className="font-mono">PENDING_APPROVAL</span> oldu ve Onay Merkezi’ne düştü.</li>
            <li>☐ Sıradan hesapla onay denendi → reddedildi (403 / kilitli buton).</li>
            <li>☐ OZKAN onayladı → görev kuyruğa döndü ve log yazıldı.</li>
            <li>☐ Retry 3 kez denendi; 4. deneme engellendi.</li>
            <li>☐ Sistem Sağlığı sayfasında bağlı/bağlı olmayan bileşenler doğru işaretlendi.</li>
            <li>☐ Loglar sayfasında tüm adımların kaydı görüldü; JSON indirildi.</li>
          </ul>
        </Section>
        <Section id="genisletme" icon={Blocks} title="10 · Genişletme (Yeni Ajan / Yeni API)" >
          <Code>{`Yeni API ucu eklemek:
1) api/<kaynak>.js olusturun (db-client.js sablonuyla)
2) CORS + hata yonetimi + logActivity ekleyin
3) Gerekiyorsa api/approvals.js'teki OZKAN kontrolunu kopyalayin
4) Tablonuzu olusturun, frontend'de /api/fetch ile cagirin

Yeni birim eklemek:
1) Ajanlar sayfasindan veya API ile kayit ekleyin
2) Frontend enum/kana listelerini guncelleyin
3) Politikalar sayfasindan yetki desenini tanimlayin`}</Code>
          <p>Yeni entegrasyonu “çalışıyor” göstermek yerine önce Sistem Sağlığı’na <span className="font-mono">UNVERIFIED</span> satırı ekleyin; canlı kontrol yazdıktan sonra <span className="font-mono">OK</span> yapın.</p>
        </Section>
        <Section id="destek" icon={LifeBuoy} title="11 · Sorun Giderme">
          <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead><tr className="border-b border-slate-700 text-slate-400"><th className="py-2 pr-3 font-semibold">Belirti</th><th className="py-2 pr-3 font-semibold">Olası Neden</th><th className="py-2 font-semibold">Çözüm</th></tr></thead><tbody className="divide-y divide-slate-800">{[
            ['Sayfa açılıyor, veri gelmiyor','API/DB bağlantısı yok','.env değerlerini ve veritabanı durumunu kontrol edin; Sistem Sağlığı → Şimdi Canlı Kontrol Et'],
            ['Giriş yapılamıyor','Şifre/e-posta hatası veya hesap yok','Kayıt olun; OZKAN için ayrı hesap oluşturun'],
            ['Onay butonları kilitli','OZKAN hesabıyla girilmedi','ozkan@… hesabıyla giriş yapın (bilinçli sınır)'],
            ['Retry butonu pasif','3 deneme doldu','Görevi OZKAN yeni görev olarak açsın'],
            ['npm ERR!','Node sürümü eski','Node 20 LTS kurup terminali yeniden açın'],
            ['Port 5173 dolu','Başka geliştirme sunucusu çalışıyor','Portu değiştirin veya eski süreci kapatın'],
          ].map(r => <tr key={r[0]}><td className="py-2.5 pr-3 font-medium text-white">{r[0]}</td><td className="py-2.5 pr-3 text-slate-400">{r[1]}</td><td className="py-2.5 text-slate-300">{r[2]}</td></tr>)}</tbody></table></div>
        </Section>
      </div>
    </div>
  );
}
