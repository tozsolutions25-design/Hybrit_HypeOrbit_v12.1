// SIMULE ARIZALI SERVIS: kuyruk gecikme hesabi (ms) - hatali surum
export function avgLatency(samples) {
  return samples.reduce((a, b) => a + b, 0) / (samples.length + 1); // HATA: +1
}
