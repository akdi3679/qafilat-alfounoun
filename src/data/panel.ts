export type PanelSlideKind = "text" | "booking" | "event" | "product";

export const panelSlides: { kind: PanelSlideKind; labelKey: string }[] = [
  { kind: "text", labelKey: "slideText" },
  { kind: "booking", labelKey: "slideBooking" },
  { kind: "event", labelKey: "slideEvent" },
  { kind: "product", labelKey: "slideProduct" },
];

export const panelMedia = {
  image: "/images/panel/booking.jpg",
  alt: { fr: "Enfants lors d'un atelier", ar: "أطفال خلال ورشة" },
} as const;

export const panelLinks = {
  announcement: "/about",
  booking: "/reservation",
  event: "/reservation",
  product: "/boutique",
} as const;