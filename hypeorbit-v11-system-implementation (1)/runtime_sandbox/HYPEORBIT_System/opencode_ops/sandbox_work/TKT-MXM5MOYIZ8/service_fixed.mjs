// OPENCODE DUZELTMESI: bos dizi korumasi eklendi, bolen duzeltildi
export function avgLatency(samples) {
  if (!Array.isArray(samples) || samples.length === 0) return 0;
  return samples.reduce((a, b) => a + b, 0) / samples.length;
}
