export interface ContactSubject {
  id: string;
  key: string;
  isOther?: boolean;
}

export const contactSubjects: ContactSubject[] = [
  { id: "booking", key: "subjects.booking" },
  { id: "workshop", key: "subjects.workshop" },
  { id: "partnership", key: "subjects.partnership" },
  { id: "press", key: "subjects.press" },
  { id: "other", key: "subjects.other", isOther: true },
];

export const contactMessageMaxLength = 2000;




export interface OpeningDay {
  id: string;
  dayKey: string;
  parts: string[]; // empty = closed
}

export const openingHours: OpeningDay[] = [
  { id: "mon", dayKey: "days.mon", parts: ["09:00 – 12:00", "14:00 – 18:00"] },
  { id: "tue", dayKey: "days.tue", parts: ["09:00 – 12:00", "14:00 – 18:00"] },
  { id: "wed", dayKey: "days.wed", parts: ["09:00 – 12:00", "14:00 – 18:00"] },
  { id: "thu", dayKey: "days.thu", parts: ["09:00 – 12:00", "14:00 – 18:00"] },
  { id: "fri", dayKey: "days.fri", parts: ["09:00 – 12:00", "14:00 – 18:00"] },
  { id: "sat", dayKey: "days.sat", parts: ["10:00 – 16:00"] },
  { id: "sun", dayKey: "days.sun", parts: [] },
];
