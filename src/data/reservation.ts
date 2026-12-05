export type BookingType = "private" | "public";

export const bookingTypes: { id: BookingType; labelKey: string; descKey: string; emoji: string }[] = [
  { id: "private", labelKey: "types.private", descKey: "types.privateDesc", emoji: "🎂" },
  { id: "public", labelKey: "types.public", descKey: "types.publicDesc", emoji: "🎪" },
];

export const timeSlots = ["09:00", "10:30", "14:00", "15:30", "17:00"] as const;
export const preferredTimes = [...timeSlots, "flexible"] as const;
export type PreferredTime = (typeof preferredTimes)[number];

export const childrenRange = { min: 1, max: 20 } as const;
export const closedWeekday = 0;
export const bookingHorizonDays = 90;