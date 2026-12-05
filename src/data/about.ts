import type { IconName } from "./navigation";

export const aboutQuadrantImages = [
  "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&h=400&fit=crop", // Happy kid
  "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=400&h=400&fit=crop", // Kids playing
  "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=400&h=400&fit=crop", // Creative kid
  "https://images.unsplash.com/photo-1472162072942-cd5147eb3902?w=400&h=400&fit=crop", // Kids laughing
];

export interface AboutHighlight {
  id: string;
  icon: IconName;
  key: string;
}

export const aboutHighlights: AboutHighlight[] = [
  { id: "creative", icon: "sparkles", key: "highlights.creative" },
  { id: "street", icon: "play", key: "highlights.street" },
  { id: "school", icon: "grid", key: "highlights.school" },
];


export interface AboutBlock {
  id: string;
  titleKey: string;
  bodyKey: string;
  image: string;
}

export const aboutStory: AboutBlock[] = [
  {
    id: "origin",
    titleKey: "story.origin.title",
    bodyKey: "story.origin.body",
    image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=900&h=700&fit=crop&q=80",
  },
  {
    id: "caravan",
    titleKey: "story.caravan.title",
    bodyKey: "story.caravan.body",
    image: "https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=900&h=700&fit=crop&q=80",
  },
  {
    id: "today",
    titleKey: "story.today.title",
    bodyKey: "story.today.body",
    image: "https://images.unsplash.com/photo-1516627145497-ae6968895b74?w=900&h=700&fit=crop&q=80",
  },
];

export interface AboutValue {
  id: string;
  icon: "heart" | "star" | "sparkles" | "gamepad";
  titleKey: string;
  textKey: string;
}

export const aboutValues: AboutValue[] = [
  { id: "joy", icon: "heart", titleKey: "values.joy.title", textKey: "values.joy.text" },
  { id: "create", icon: "sparkles", titleKey: "values.create.title", textKey: "values.create.text" },
  { id: "play", icon: "gamepad", titleKey: "values.play.title", textKey: "values.play.text" },
  { id: "care", icon: "star", titleKey: "values.care.title", textKey: "values.care.text" },
];

export interface AboutMilestone {
  id: string;
  year: string;
  titleKey: string;
  textKey: string;
}

export const aboutMilestones: AboutMilestone[] = [
  { id: "m1", year: "2019", titleKey: "milestones.m1.title", textKey: "milestones.m1.text" },
  { id: "m2", year: "2022", titleKey: "milestones.m2.title", textKey: "milestones.m2.text" },
  { id: "m3", year: "2026", titleKey: "milestones.m3.title", textKey: "milestones.m3.text" },
];

export interface AboutStat {
  id: string;
  value: string;
  labelKey: string;
}

export const aboutStats: AboutStat[] = [
  { id: "cities", value: "6", labelKey: "stats.cities" },
  { id: "kids", value: "500+", labelKey: "stats.kids" },
  { id: "years", value: "10+", labelKey: "stats.years" },
  { id: "workshops", value: "40+", labelKey: "stats.workshops" },
];

export interface AboutService {
  id: string;
  icon: "sparkles" | "cookie" | "star" | "heart" | "gamepad" | "calendar";
  titleKey: string;
  textKey: string;
  bullets: string[];
  accent: "primary" | "secondary";
}

export const aboutServices: AboutService[] = [
  {
    id: "workshops", icon: "sparkles", accent: "primary",
    titleKey: "services.workshops.title", textKey: "services.workshops.text",
    bullets: ["services.workshops.b1", "services.workshops.b2", "services.workshops.b3"],
  },
  {
    id: "birthday", icon: "cookie", accent: "secondary",
    titleKey: "services.birthday.title", textKey: "services.birthday.text",
    bullets: ["services.birthday.b1", "services.birthday.b2", "services.birthday.b3"],
  },
  {
    id: "shows", icon: "star", accent: "primary",
    titleKey: "services.shows.title", textKey: "services.shows.text",
    bullets: ["services.shows.b1", "services.shows.b2", "services.shows.b3"],
  },
  {
    id: "faces", icon: "heart", accent: "secondary",
    titleKey: "services.faces.title", textKey: "services.faces.text",
    bullets: ["services.faces.b1", "services.faces.b2", "services.faces.b3"],
  },
  {
    id: "games", icon: "gamepad", accent: "primary",
    titleKey: "services.games.title", textKey: "services.games.text",
    bullets: ["services.games.b1", "services.games.b2", "services.games.b3"],
  },
  {
    id: "school", icon: "calendar", accent: "secondary",
    titleKey: "services.school.title", textKey: "services.school.text",
    bullets: ["services.school.b1", "services.school.b2", "services.school.b3"],
  },
];


/* ── Service cards (content + imagery live here, never in the page) ── */

export type AboutServiceGlyph =
  | "palette"
  | "cake"
  | "puppet"
  | "face"
  | "gamepad"
  | "school";

export interface AboutServiceCard {
  id: string;
  glyph: AboutServiceGlyph;
  accent: "primary" | "secondary";
  titleKey: string;
  textKey: string;
  bullets: string[];
  image: string;
}

const aboutImg = (id: string) =>
  `https://images.unsplash.com/${id}?w=800&h=640&fit=crop&q=80`;

export const aboutServiceCards: AboutServiceCard[] = [
  {
    id: "workshops",
    glyph: "palette",
    accent: "primary",
    titleKey: "services.workshops.title",
    textKey: "services.workshops.text",
    bullets: ["services.workshops.b1", "services.workshops.b2", "services.workshops.b3"],
    image: aboutImg("photo-1513364776144-60967b0f800f"),
  },
  {
    id: "birthday",
    glyph: "cake",
    accent: "secondary",
    titleKey: "services.birthday.title",
    textKey: "services.birthday.text",
    bullets: ["services.birthday.b1", "services.birthday.b2", "services.birthday.b3"],
    image: aboutImg("photo-1530103862676-de8c9debad1d"),
  },
  {
    id: "shows",
    glyph: "puppet",
    accent: "primary",
    titleKey: "services.shows.title",
    textKey: "services.shows.text",
    bullets: ["services.shows.b1", "services.shows.b2", "services.shows.b3"],
    image: aboutImg("photo-1459749411175-04bf52d491d0"),
  },
  {
    id: "faces",
    glyph: "face",
    accent: "secondary",
    titleKey: "services.faces.title",
    textKey: "services.faces.text",
    bullets: ["services.faces.b1", "services.faces.b2", "services.faces.b3"],
    image: aboutImg("photo-1560961911-ba7ef651a54f"),
  },
  {
    id: "games",
    glyph: "gamepad",
    accent: "primary",
    titleKey: "services.games.title",
    textKey: "services.games.text",
    bullets: ["services.games.b1", "services.games.b2", "services.games.b3"],
    image: aboutImg("photo-1472162072942-cd5147eb3902"),
  },
  {
    id: "school",
    glyph: "school",
    accent: "secondary",
    titleKey: "services.school.title",
    textKey: "services.school.text",
    bullets: ["services.school.b1", "services.school.b2", "services.school.b3"],
    image: aboutImg("photo-1503676260728-1c00da094a0b"),
  },
];

export const aboutValueImages: Record<string, string> = {
  joy: aboutImg("photo-1503454537195-1dcabb73ffb9"),
  create: aboutImg("photo-1596464716127-f2a82984de30"),
  play: aboutImg("photo-1516627145497-ae6968895b74"),
  care: aboutImg("photo-1452860606245-08befc0ff44b"),
};