export const settings = {
  locale: { default: "fr", supported: ["fr", "ar"] as const },
  cookie: { key: "cookie_consent", expiresDays: 365, bannerDelayMs: 3000, quietWindowMs: 120_000 },
  panel: { key: "qafilat-panel-last-shown", cooldownHours: 1, openDelayMs: 2500 },
  newsletter: { defaultCountry: "TN" as const, limit: 5, windowMs: 600_000 },
  scroll: { threshold: 8 },
} as const;