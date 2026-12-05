export type TvCategoryId = "all" | "birthday" | "events" | "workshops";

export interface TvCategory {
  id: TvCategoryId;
  labelKey: string;
}

export const tvCategories: TvCategory[] = [
  { id: "all", labelKey: "categories.all" },
  { id: "birthday", labelKey: "categories.birthday" },
  { id: "events", labelKey: "categories.events" },
  { id: "workshops", labelKey: "categories.workshops" },
];

export interface TvItem {
  id: string;
  kind: "video" | "image";
  category: Exclude<TvCategoryId, "all">;
  poster: string;
  src: string;
  titleKey: string;
  span: "1x1" | "2x1";
  descriptionKey: string;
  year: string;
  duration: string;
  tags: string[];
  featured?: boolean;
}

const P = (id: string, w: number, h: number) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${h}&fit=crop&q=80`;

export const tvItems: TvItem[] = [
  {
    id: "t1", kind: "video", category: "birthday", span: "1x1",
    poster: P("photo-1530103862676-de8c9debad1d", 900, 600),
    src: "/videos/tv/anniversaire.mp4",
    titleKey: "items.t1", descriptionKey: "descriptions.t1",
    year: "2026", duration: "2:14", tags: ["kids", "party"],
  },
  {
    id: "t2", kind: "image", category: "workshops", span: "2x1",
    poster: P("photo-1513364776144-60967b0f800f", 900, 600),
    src: P("photo-1513364776144-60967b0f800f", 1600, 1000),
    titleKey: "items.t2", descriptionKey: "descriptions.t2",
    year: "2026", duration: "", tags: ["paint", "hands"],
  },
  {
    id: "t3", kind: "video", category: "events", span: "2x1", featured: true,
    poster: P("photo-1459749411175-04bf52d491d0", 1920, 1080),
    src: "/videos/tv/spectacle.mp4",
    titleKey: "items.t3", descriptionKey: "descriptions.t3",
    year: "2026", duration: "3:41", tags: ["stage", "crowd"],
  },
  {
    id: "t4", kind: "image", category: "birthday", span: "2x1",
    poster: P("photo-1560961911-ba7ef651a54f", 900, 600),
    src: P("photo-1560961911-ba7ef651a54f", 1600, 1000),
    titleKey: "items.t4", descriptionKey: "descriptions.t4",
    year: "2026", duration: "", tags: ["faces", "colour"],
  },
  {
    id: "t5", kind: "image", category: "events", span: "2x1",
    poster: P("photo-1533174072545-7a4b6ad7a6c3", 900, 600),
    src: P("photo-1533174072545-7a4b6ad7a6c3", 1600, 1000),
    titleKey: "items.t5", descriptionKey: "descriptions.t5",
    year: "2026", duration: "", tags: ["crowd", "village"],
  },
  {
    id: "t6", kind: "video", category: "workshops", span: "2x1",
    poster: P("photo-1503676260728-1c00da094a0b", 900, 600),
    src: "/videos/tv/marionnettes.mp4",
    titleKey: "items.t6", descriptionKey: "descriptions.t6",
    year: "2025", duration: "2:58", tags: ["puppets", "craft"],
  },
  {
    id: "t7", kind: "image", category: "birthday", span: "2x1",
    poster: P("photo-1464349095431-e9a21285b5f3", 900, 600),
    src: P("photo-1464349095431-e9a21285b5f3", 1600, 1000),
    titleKey: "items.t7", descriptionKey: "descriptions.t7",
    year: "2025", duration: "", tags: ["cake", "party"],
  },
  {
    id: "t8", kind: "video", category: "events", span: "2x1",
    poster: P("photo-1504609773096-104ff2c73ba4", 900, 600),
    src: "/videos/tv/danse.mp4",
    titleKey: "items.t8", descriptionKey: "descriptions.t8",
    year: "2025", duration: "4:05", tags: ["dance", "stage"],
  },
  {
    id: "t9", kind: "image", category: "workshops", span: "2x1",
    poster: P("photo-1452860606245-08befc0ff44b", 900, 600),
    src: P("photo-1452860606245-08befc0ff44b", 1600, 1000),
    titleKey: "items.t9", descriptionKey: "descriptions.t9",
    year: "2025", duration: "", tags: ["clay", "hands"],
  },
  {
    id: "t10", kind: "video", category: "birthday", span: "2x1",
    poster: P("photo-1472162072942-cd5147eb3902", 900, 600),
    src: "/videos/tv/ballon.mp4",
    titleKey: "items.t10", descriptionKey: "descriptions.t10",
    year: "2025", duration: "1:47", tags: ["kids", "games"],
  },
  {
    id: "t11", kind: "image", category: "events", span: "2x1",
    poster: P("photo-1516627145497-ae6968895b74", 900, 600),
    src: P("photo-1516627145497-ae6968895b74", 1600, 1000),
    titleKey: "items.t11", descriptionKey: "descriptions.t11",
    year: "2024", duration: "", tags: ["village", "caravan"],
  },
  {
    id: "t12", kind: "image", category: "workshops", span: "2x1",
    poster: P("photo-1596464716127-f2a82984de30", 900, 600),
    src: P("photo-1596464716127-f2a82984de30", 1600, 1000),
    titleKey: "items.t12", descriptionKey: "descriptions.t12",
    year: "2024", duration: "", tags: ["masks", "craft"],
  },
];

export const tvHomeLimit = 8;