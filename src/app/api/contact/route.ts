import { NextResponse } from "next/server";
import { z } from "zod";
import { isValidPhoneNumber } from "libphonenumber-js";
import { contactMessageMaxLength, contactSubjects } from "@/data/contact";
import { settings } from "@/data/settings";

const Schema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().toLowerCase().email().max(254).optional().or(z.literal("")),
    phone: z
      .string()
      .trim()
      .max(24)
      .optional()
      .or(z.literal(""))
      .refine(
        (v) => !v || isValidPhoneNumber(v, settings.newsletter.defaultCountry),
        { message: "invalidPhone" }
      ),
    message: z.string().trim().min(10).max(contactMessageMaxLength),
    subjectId: z.enum(contactSubjects.map((s) => s.id) as [string, ...string[]]),
    customSubject: z.string().trim().max(120).optional(),
    locale: z.enum(["fr", "ar"]),
    website: z.string().max(0).optional(),
  })
  .strict()
  .refine((d) => Boolean(d.email || d.phone), { message: "contactRequired" });

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalidRequest" }, { status: 400 });
  }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalidRequest" }, { status: 400 });
  }

  if (parsed.data.website) {
    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  }

  console.info(
    JSON.stringify({
      level: "info",
      event: "contact.submitted",
      subject: parsed.data.subjectId,
      channel: parsed.data.email ? "email" : "phone",
      locale: parsed.data.locale,
      at: new Date().toISOString(),
    })
  );

  return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}