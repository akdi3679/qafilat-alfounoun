export interface ServiceOption { slug: string; name: { fr: string; ar: string } }

export const serviceOptions: ServiceOption[] = [
  { slug: "atelier-creatif", name: { fr: "Atelier créatif", ar: "ورشة إبداعية" } },
  { slug: "spectacle", name: { fr: "Spectacle de rue", ar: "عرض في الشارع" } },
  { slug: "anniversaire", name: { fr: "Anniversaire", ar: "عيد ميلاد" } },
  { slug: "evenement-ecole", name: { fr: "Événement scolaire", ar: "مناسبة مدرسية" } },
];

export const nextEvent = {
  id: "evt-caravane-tataouine",
  title: { fr: "Caravane des Arts — Tataouine", ar: "قافلة الفنون — تطاوين" },
  date: "2027-01-15",
  location: { fr: "Place centrale, Tataouine", ar: "الساحة المركزية، تطاوين" },
  image: "/images/events/caravane-tataouine.jpg",
} as const;

export const featuredProduct = {
  id: "prd-kit-peinture",
  slug: "kit-peinture-enfant",
  name: { fr: "Kit de peinture pour enfants", ar: "طقم رسم للأطفال" },
  price: 45,
  discountPercentage: 20,
  image: "/images/boutique/kit-peinture.jpg",
} as const;

export function finalPrice(p: { price: number; discountPercentage: number | null }): number {
  return Math.round(p.price * (1 - (p.discountPercentage ?? 0) / 100));
}