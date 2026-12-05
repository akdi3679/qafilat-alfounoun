export const reviewsConfig = {
  sociablekitEmbedId: "25674398", // ← your real embed ID here
  widgetScript: "https://widgets.sociablekit.com/google-reviews/widget.js",
} as const;
export interface FallbackReview {
  id: string;
  name: string;
  rating: number;
  roleKey: string;
  quoteKey: string;
}

export const fallbackReviews: FallbackReview[] = [
  { id: "r1", name: "Amel B.", rating: 5, roleKey: "roles.parent", quoteKey: "quotes.r1" },
  { id: "r2", name: "Ecole Bir Lahmar", rating: 5, roleKey: "roles.school", quoteKey: "quotes.r2" },
  { id: "r3", name: "Mohamed K.", rating: 5, roleKey: "roles.parent", quoteKey: "quotes.r3" },
];
