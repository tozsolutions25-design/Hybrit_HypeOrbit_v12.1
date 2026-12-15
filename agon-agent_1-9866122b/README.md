# HypeOrbit V99 — Görev, Onay ve Denetim Konsolu

Türkçe, responsive ve erişilebilir web dashboard. **OZKAN (A2)** nihai yetkili ve tek onay mercii; **HERMES (A1)** görev koordinasyonunu üstlenir; **BIRIM-01..05** görev alır ve izlenir.

- BIRIM-01 · İçerik / Medya / Marka
- BIRIM-02 · Web / SEO / SaaS
- BIRIM-03 · Ticaret / Pazarlama / Büyüme / Müşteri ve Talepler
- BIRIM-04 · Yerel Yapay Zekâ / GPU Koordinasyonu
- BIRIM-05 · Teknik Güvenlik / Durdurma / Denetim

## Özellikler
- Görev atama ve yaşam döngüsü (BACKLOG → QUEUED → IN_PROGRESS → IN_REVIEW → COMPLETED/FAILED/BLOCKED/CANCELLED)
- Sonuç enum’ları: `PASS, FAIL, BLOCKED, REVISION_REQUIRED, PENDING_APPROVAL, NOT_APPLICABLE`
- Retry en fazla **3** deneme
- Onay Merkezi: yalnızca OZKAN (A2) onay verebilir (UI + API). HERMES/ajanlar onay veremez.
- Ajan detayları, log/aktivite (append-only), sistem sağlığı, ayarlar ve politika katmanı
- Obsidian Vault notları (yerelde `.md` aynası; bulutta DB aynası olarak işaretli)
- Dürüst entegrasyon durumu: yapılandırılmamış/doğrulanmamış bileşenler açıkça işaretlenir

## Windows 11 Yerel Kurulum (özet)
1. Node.js 20+, Git, PostgreSQL 16+ veya Docker Desktop, Obsidian kurun.
2. `git clone …` → `.env.example` dosyasını `.env` yapın.
3. `docker compose up -d` (veya native PostgreSQL).
4. `npm install` → `npm run dev` → http://localhost:5173

Ayrıntılar: [docs/WINDOWS11_KURULUM.md](docs/WINDOWS11_KURULUM.md) · Mimari: [docs/MIMARI.md](docs/MIMARI.md) · Uygulama içi: **Windows 11 Kurulum** sayfası.

## Demo Hesap (bu bulut sürümü)
- OZKAN (A2): `ozkan@hypeorbit.local` / `HypeOrbit2026!` — onay yetkili
- Kendi e-postanızla da kayıt olabilirsiniz; onay yetkisi bilinçli olarak yalnızca OZKAN hesabındadır.

## Teknolojiler
Vite + React + TypeScript + Tailwind CSS + Framer Motion · Vercel API Routes · Supabase (PostgreSQL + Auth) · lucide-react
