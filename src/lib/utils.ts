import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

export function formatTND(amount: number): string {
  return new Intl.NumberFormat("fr-TN", {
    style: "currency", currency: "TND",
    minimumFractionDigits: 0, maximumFractionDigits: 3,
  }).format(amount);
}