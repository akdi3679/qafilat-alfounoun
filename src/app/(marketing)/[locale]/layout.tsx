import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { Toaster } from "sonner";
import { Navbar } from "@/components/layout/Navbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { Footer } from "@/components/layout/Footer";
import { FloatingPanel } from "@/components/shared/FloatingPanel";
import { CookieConsent } from "@/components/shared/CookieConsent";
import { brand, type Locale } from "@/data/brand";
import { settings } from "@/data/settings";
import { CartProvider } from "@/components/providers/CartProvider";

interface Props {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return settings.locale.supported.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = locale === "ar" ? "ar" : "fr";
  return {
    title: { default: brand.name[l], template: `%s | ${brand.name[l]}` },
    description: brand.slogan[l],
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!settings.locale.supported.includes(locale as Locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <NextIntlClientProvider messages={messages} locale={locale}>
      <CartProvider>
      <div lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="flex min-h-screen flex-col">
        <Navbar />
        <main id="main" className="flex-1 ">{children}
</main>
        <Footer />
        <BottomNav />
        <FloatingPanel />
        <CookieConsent />
      </div>
      <Toaster position="top-center" richColors closeButton />
      </CartProvider>
    </NextIntlClientProvider>
  );
}