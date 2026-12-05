export interface HeroSlide {
  id: string;
  image: string;
  titleKey: string;
  subtitleKey: string;
  ctaKey: string;
  href: string;
}

export const heroSlides: HeroSlide[] = [
  {
    id: "caravane",
    image:
      "https://images.unsplash.com/photo-1503220317375-969806796292?w=1920&h=1080&fit=crop&q=80",
    titleKey: "slides.caravane.title",
    subtitleKey: "slides.caravane.subtitle",
    ctaKey: "slides.caravane.cta",
    href: "/reservation",
  },
  {
    id: "ateliers",
    image:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1920&h=1080&fit=crop&q=80",
    titleKey: "slides.ateliers.title",
    subtitleKey: "slides.ateliers.subtitle",
    ctaKey: "slides.ateliers.cta",
    href: "/tv",
  },
  {
    id: "boutique",
    image:
      "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1920&h=1080&fit=crop&q=80",
    titleKey: "slides.boutique.title",
    subtitleKey: "slides.boutique.subtitle",
    ctaKey: "slides.boutique.cta",
    href: "/boutique",
  },
];

export const heroFallbackImages = {
  swim: "https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?w=800&h=1000&fit=crop&q=80",
  chess: "https://images.unsplash.com/photo-152969921195273dfdc353f1f20518a0?w=600&h=600&fit=crop&q=80",
} as const;

export const heroAutoplayMs = 6000;