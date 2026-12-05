export interface EventItem {
  id: string;
  date: string;
  image: string;
  titleKey: string;
  locationKey: string;
}

export const upcomingEvents: EventItem[] = [];

export const previousEvents: EventItem[] = [
  {
    id: "e1",
    date: "2026-11-14",
    image:
      "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=1200&h=700&fit=crop&q=80",
    titleKey: "items.e1.title",
    locationKey: "items.e1.location",
  },
  {
    id: "e2",
    date: "2026-10-02",
    image:
      "https://images.unsplash.com/photo-1544816155-12f9ccb2d5b4?w=1200&h=700&fit=crop&q=80",
    titleKey: "items.e2.title",
    locationKey: "items.e2.location",
  },
  {
    id: "e3",
    date: "2026-08-21",
    image:
      "https://images.unsplash.com/photo-1560961911-ba7ef651a54f?w=1200&h=700&fit=crop&q=80",
    titleKey: "items.e3.title",
    locationKey: "items.e3.location",
  },
];

export const eventsPerView = { base: 1, sm: 2, lg: 3 } as const;