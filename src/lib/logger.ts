type LogLevel = "info" | "warn" | "error" | "debug";

const REDACTED_KEYS = [
  "password", "token", "authorization", "cookie",
  "creditCard", "apiKey", "secret", "session"
];

function redact(obj: unknown, depth = 0): unknown {
  if (depth > 5) return "[MAX_DEPTH]";
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) return obj.map((v) => redact(v, depth + 1));

  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const isSecret = REDACTED_KEYS.some((r) => k.toLowerCase().includes(r.toLowerCase()));
    if (isSecret) out[k] = "[REDACTED]";
    else out[k] = redact(v, depth + 1);
  }
  return out;
}

function emit(level: LogLevel, message: string, data?: Record<string, unknown>) {
  const entry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || "development",
    ...(data ? redact(data) as Record<string, unknown> : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export const logger = {
  info: (m: string, d?: Record<string, unknown>) => emit("info", m, d),
  warn: (m: string, d?: Record<string, unknown>) => emit("warn", m, d),
  error: (m: string, d?: Record<string, unknown>) => emit("error", m, d),
  debug: (m: string, d?: Record<string, unknown>) => emit("debug", m, d),
};
