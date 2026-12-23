import { simWorkerTick } from "./worker";

/**
 * A+ EMIR YASAM DONGUSU (OZKAN 22.12 onayi): uretim kendiliginden ilerler.
 * - ensureAutoTick: ilk yetkili panel isteginden sonra 5 sn'de bir worker tick atar.
 * - setSimRunning/pauseAutoTick: sanal test sirasinda tick DURUR (testler isleri
 *   kendi adimlariyla dogrular; arka planda tick yarisi testi bozar).
 * globalThis uzerinde tek orneklem; Next hot-reload / cift import guvenli.
 */
const g = globalThis as {
  __hoAutoTick?: ReturnType<typeof setInterval>;
  __hoSimRunning?: boolean;
};

const TICK_MS = 5000;

export function setSimRunning(v: boolean) {
  g.__hoSimRunning = v;
}

export function pauseAutoTick() {
  if (g.__hoAutoTick) {
    clearInterval(g.__hoAutoTick);
    g.__hoAutoTick = undefined;
  }
}

export function ensureAutoTick() {
  if (g.__hoAutoTick || g.__hoSimRunning) return;
  g.__hoAutoTick = setInterval(() => {
    if (g.__hoSimRunning) return;
    // skipHeartbeat: GAMER canliligi yalnizca GERCEK GAMER worker'inin
    // /api/worker/heartbeat POST'u ile olculur. Autotick (panel uzerindeki
    // GPU tick'i) kalp atarsa GAMER kapaliyken bile effective=true kalir
    // (yeşil rozet + claim zinciri GAMER aci sanir + bridge hatalari).
    void simWorkerTick(undefined, { real: true, skipHeartbeat: true }).catch(() => {});
  }, TICK_MS);
}
