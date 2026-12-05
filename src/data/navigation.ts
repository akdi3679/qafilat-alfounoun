


export type IconName =
  | "check"
  | "phone"
  | "info"
  | "menu"
  | "home"
  | "calendar"
  | "tv"
  | "bag"
  | "mail"
  | "cart"
  | "close"
  | "globe"
  | "pin"
  | "external"
  | "chevronLeft"
  | "chevronRight"
  | "arrowRight"
  | "play"
  | "pause"
  | "mute"
  | "sound"
  | "user"
  | "search"
  | "plus"
  | "minus"
  | "star"
  | "sparkles"     // ← Added
  | "gamepad"      // ← Added
  | "heart"        // ← Added
  | "palette"      // ← Added
  | "cake"         // ← Added
  | "puppet"       // ← Added
  | "face"         // ← Added
  | "school"       // ← Added
  | "youtube";


export interface NavItem { href: string; labelKey: string; icon: IconName }

export const mainNav: NavItem[] = [
  { href: "/", labelKey: "home", icon: "home" },
  { href: "/about", labelKey: "about", icon: "info" },
  { href: "/reservation", labelKey: "reservation", icon: "calendar" },
  { href: "/tv", labelKey: "tv", icon: "tv" },
  { href: "/boutique", labelKey: "boutique", icon: "bag" },
  { href: "/contact", labelKey: "contact", icon: "mail" },
];
 
export const bottomNav: NavItem[] = [
 { href: "/boutique", labelKey: "boutique", icon: "bag" },
  { href: "/reservation", labelKey: "reservation", icon: "calendar" },
 ];

export const footerColumns = [
  { titleKey: "explore", links: [
    { href: "/", labelKey: "home" },
    { href: "/about", labelKey: "about" },
    { href: "/tv", labelKey: "tv" },
  ]},
  { titleKey: "act", links: [
    { href: "/reservation", labelKey: "reservation" },
    { href: "/boutique", labelKey: "boutique" },
    { href: "/contact", labelKey: "contact" },
  ]},
  { titleKey: "legal", links: [
    { href: "/mentions-legales", labelKey: "terms" },
    { href: "/politique-confidentialite", labelKey: "privacy" },
    { href: "/cookies", labelKey: "cookies" },
    { href: "/cgv", labelKey: "cgv" },
  ]},
] as const;

export const legalLinks = [
  { href: "/mentions-legales", labelKey: "terms" },
  { href: "/politique-confidentialite", labelKey: "privacy" },
  { href: "/cgv", labelKey: "cgv" },
] as const;

export const localeOptions = [
  { code: "fr", labelKey: "languageFr" },
  { code: "ar", labelKey: "languageAr" },
] as const;