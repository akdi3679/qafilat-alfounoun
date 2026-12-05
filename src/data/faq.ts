export interface FaqItem {
  id: string;
  questionKey: string;
  answerKey: string;
}

export const faqItems: FaqItem[] = [
  { id: "q1", questionKey: "items.q1.q", answerKey: "items.q1.a" },
  { id: "q2", questionKey: "items.q2.q", answerKey: "items.q2.a" },
  { id: "q3", questionKey: "items.q3.q", answerKey: "items.q3.a" },
  { id: "q4", questionKey: "items.q4.q", answerKey: "items.q4.a" },
  { id: "q5", questionKey: "items.q5.q", answerKey: "items.q5.a" },
  { id: "q6", questionKey: "items.q6.q", answerKey: "items.q6.a" },
];

export const faqPerSlide = 3;
