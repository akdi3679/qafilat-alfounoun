export type ProductCategoryId = "all" | "kits" | "puppets" | "books" | "masks";

export interface ProductCategory {
  id: ProductCategoryId;
  labelKey: string;
}

export const productCategories: ProductCategory[] = [
  { id: "all", labelKey: "categories.all" },
  { id: "kits", labelKey: "categories.kits" },
  { id: "puppets", labelKey: "categories.puppets" },
  { id: "books", labelKey: "categories.books" },
  { id: "masks", labelKey: "categories.masks" },
];

export type ProductSortId = "newest" | "price_asc" | "price_desc" | "name_asc";

export const productSorts: { id: ProductSortId; labelKey: string }[] = [
  { id: "newest", labelKey: "sort.newest" },
  { id: "price_asc", labelKey: "sort.priceAsc" },
  { id: "price_desc", labelKey: "sort.priceDesc" },
  { id: "name_asc", labelKey: "sort.nameAsc" },
];

export interface Product {
  id: string;
  slug: string;
  price: number;
  discountPercentage: number | null;
  showOriginalPrice: boolean;
  isLimited: boolean;
  image: string;
  nameKey: string;
  category: Exclude<ProductCategoryId, "all">;
  descriptionKey: string;
  stock: number;
  createdAt: string;
  featured?: boolean;
  gallery?: string[];
}

const U = (id: string, w = 700) =>
  `https://images.unsplash.com/${id}?w=${w}&h=${w}&fit=crop&q=80`;

export const products: Product[] = [
  {
    id: "p1", slug: "kit-peinture-enfant", price: 45, discountPercentage: 20,
    showOriginalPrice: true, isLimited: false, featured: true,
    image: U("photo-1513364776144-60967b0f800f"),
    gallery: [U("photo-1513364776144-60967b0f800f"), U("photo-1596464716127-f2a82984de30")],
    nameKey: "items.p1", descriptionKey: "descriptions.p1",
    category: "kits", stock: 14, createdAt: "2026-11-20",
  },
  {
    id: "p2", slug: "marionnette-tissu", price: 32, discountPercentage: null,
    showOriginalPrice: false, isLimited: true, featured: true,
    image: U("photo-1503676260728-1c00da094a0b"),
    nameKey: "items.p2", descriptionKey: "descriptions.p2",
    category: "puppets", stock: 3, createdAt: "2026-11-08",
  },
  {
    id: "p3", slug: "carnet-croquis", price: 18, discountPercentage: null,
    showOriginalPrice: false, isLimited: false, featured: true,
    image: U("photo-1531346878377-a5be208f8cda"),
    nameKey: "items.p3", descriptionKey: "descriptions.p3",
    category: "books", stock: 40, createdAt: "2026-10-30",
  },
  {
    id: "p4", slug: "kit-masques-papier", price: 27, discountPercentage: 15,
    showOriginalPrice: true, isLimited: false, featured: true,
    image: U("photo-1596464716127-f2a82984de30"),
    nameKey: "items.p4", descriptionKey: "descriptions.p4",
    category: "masks", stock: 22, createdAt: "2026-10-12",
  },
  {
    id: "p5", slug: "kit-argile-couleur", price: 38, discountPercentage: null,
    showOriginalPrice: false, isLimited: false,
    image: U("photo-1452860606245-08befc0ff44b"),
    nameKey: "items.p5", descriptionKey: "descriptions.p5",
    category: "kits", stock: 11, createdAt: "2026-09-28",
  },
  {
    id: "p6", slug: "marionnette-chaussette", price: 24, discountPercentage: 10,
    showOriginalPrice: true, isLimited: false,
    image: U("photo-1472162072942-cd5147eb3902"),
    nameKey: "items.p6", descriptionKey: "descriptions.p6",
    category: "puppets", stock: 18, createdAt: "2026-09-14",
  },
  {
    id: "p7", slug: "livre-contes-sud", price: 29, discountPercentage: null,
    showOriginalPrice: false, isLimited: true,
    image: U("photo-1512820790803-83ca734da794"),
    nameKey: "items.p7", descriptionKey: "descriptions.p7",
    category: "books", stock: 5, createdAt: "2026-08-30",
  },
  {
    id: "p8", slug: "masques-animaux", price: 21, discountPercentage: null,
    showOriginalPrice: false, isLimited: false,
    image: U("photo-1503454537195-1dcabb73ffb9"),
    nameKey: "items.p8", descriptionKey: "descriptions.p8",
    category: "masks", stock: 30, createdAt: "2026-08-18",
  },
];

export const featuredProducts = products.filter((p) => p.featured);

export function productFinalPrice(p: Product): number {
  return Math.round(p.price * (1 - (p.discountPercentage ?? 0) / 100));
}

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export const productsPerView = { base: 1, sm: 2, md: 3, lg: 4 } as const;
export const productsBatchSize = 8;