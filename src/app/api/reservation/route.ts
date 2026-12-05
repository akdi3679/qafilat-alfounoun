import { NextResponse } from "next/server";
import { z } from "zod";
import { childrenRange, preferredTimes } from "@/data/reservation";

const Schema = z
  .object({
    type: z.enum(["private", "public"]),
    service: z.string().min(1).max(60),
    customService: z.string().max(120).optional(),
    children: z.number().int().min(childrenRange.min).max(childrenRange.max),
    eventName: z.string().max(120).optional(),
    name: z.string().trim().min(2).max(100),
    phone: z.string().trim().min(6).max(24),
    email: z.string().trim().max(254).optional().or(z.literal("")),
    location: z.string().trim().min(2).max(160),
    preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
    preferredTime: z.enum(preferredTimes),
    notes: z.string().max(600).optional(),
    locale: z.enum(["fr", "ar"]),
  })
  .strict();

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalidRequest" }, { status: 400 });
  }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalidRequest" }, { status: 400 });

  const reference = "RS-" + Date.now().toString(36).toUpperCase().slice(-6);

  console.info(
    JSON.stringify({
      level: "info",
      event: "reservation.requested",
      reference,
      type: parsed.data.type,
      service: parsed.data.service,
      children: parsed.data.children,
      preferredDate: parsed.data.preferredDate || null,
      preferredTime: parsed.data.preferredTime,
      locale: parsed.data.locale,
      at: new Date().toISOString(),
    })
  );

  return NextResponse.json({ ok: true, reference }, { headers: { "Cache-Control": "no-store" } });
}