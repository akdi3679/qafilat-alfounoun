import "./globals.css";
import { outfit } from "@/lib/fonts";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={outfit.variable} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}