export const locales = ["fr", "ar"] as const;
export type Locale = (typeof locales)[number];


export const brand = {
  logo: "/logo.png",
  name: { fr: "qafilat al founoun", ar: "قافلة الفنون" },
  slogan: {
    fr: "Choisi par les parents, adoré par les enfants",
    ar: "اختيار الآباء، ومحبوب من الأطفال",
  },
  address: { fr: "Tataouine, Tunisie", ar: "تطاوين، تونس" },
  email: "contact@qafilat-alfounoun.tn",
  phone: "+216 00 000 000",
  social: [
    { platform: "Facebook", url: "https://facebook.com/" },
    { platform: "Instagram", url: "https://instagram.com/" },
    { platform: "TikTok", url: "https://tiktok.com/" },
    { platform: "YouTube", url: "https://youtube.com/" },
  ],
} as const;