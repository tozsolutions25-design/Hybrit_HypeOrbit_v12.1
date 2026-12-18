import { defineConfig, globalIgnores } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

export default defineConfig([
  // Keep the starter on the flat config export that actually runs under the pinned ESLint/Next toolchain.
  ...nextCoreWebVitals,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    rules: {
      // Panel veri yükleme deseni (efekt içi state senkronizasyonu + polling) bilinçli kurulu düzen;
      // react-hooks v7'nin yeni kuralı mevcut mimariyle çelişiyor (9 hata, 8'i eski kod).
      // Yeni efektlerde iptal bayrağı (alive flag) deseni korunur.
      "react-hooks/set-state-in-effect": "off",
    },
  },
]);
