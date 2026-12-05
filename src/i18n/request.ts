import { getRequestConfig } from "next-intl/server";
import { settings } from "@/data/settings";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = settings.locale.supported.includes(requested as "fr" | "ar")
    ? (requested as string)
    : settings.locale.default;
  return { locale, messages: (await import(`../../messages/${locale}.json`)).default };
});