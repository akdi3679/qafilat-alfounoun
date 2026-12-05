import { redirect } from "next/navigation";
import { settings } from "@/data/settings";

export default function RootPage() {
  redirect(`/${settings.locale.default}`);
}