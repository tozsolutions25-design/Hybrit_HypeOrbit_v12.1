import { weekendMeeting } from "./notebooks";
import { isoWeek } from "./util";

/* Hafta sonu toplantisi zamanlayicisi (K1b):
   Cumartesi/Pazar 30 dk'da bir — bu hafta icin VAULT_BATCH karti yoksa ve
   aktif defter kaydi varsa toplantiyi otomatik calistirir (tek kart olusturur;
   onay yine yalnizca OZKAN'dir). Idempotent: kart varsa tekrar calismaz. */

const g = globalThis as typeof globalThis & { __hoScheduler?: boolean; __hoMeetingRunning?: boolean };

export function startScheduler() {
  if (g.__hoScheduler) return;
  g.__hoScheduler = true;
  const TICK_MS = 30 * 60 * 1000;
  const timer = setInterval(async () => {
    try {
      const d = new Date();
      const day = d.getDay(); // 0=Pazar, 6=Cumartesi
      if (day !== 0 && day !== 6) return;
      if (g.__hoMeetingRunning) return;
      g.__hoMeetingRunning = true;
      try {
        await weekendMeeting(isoWeek(d));
      } catch {
        // kayit yok / kart zaten var / STOP aktif — sessizce yoksay
      } finally {
        g.__hoMeetingRunning = false;
      }
    } catch {
      /* zamanlayici hatasi paneli etkilemez */
    }
  }, TICK_MS);
  timer.unref?.();
}
