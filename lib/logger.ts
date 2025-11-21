export function logInfo(message: string, meta?: unknown) {
  try { console.log(`[INFO] ${message}`, meta ?? ''); } catch {}
}

export function logWarn(message: string, meta?: unknown) {
  try { console.warn(`[WARN] ${message}`, meta ?? ''); } catch {}
}

export function logError(message: string, meta?: unknown) {
  try { console.error(`[ERROR] ${message}`, meta ?? ''); } catch {}
}
