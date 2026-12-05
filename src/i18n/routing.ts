import { defineRouting } from "next-intl/routing";
import { settings } from "@/data/settings";

export const routing = defineRouting({
  locales: settings.locale.supported,
  defaultLocale: settings.locale.default,
  localePrefix: "always",
});