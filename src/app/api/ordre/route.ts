import { NextResponse } from "next/server";
import { z } from "zod";

const Schema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(24),
  city: z.string().trim().min(2).max(80),
  items: z.array(z.object({
    id: z.string(), slug: z.string(),
    qty: z.number().int().min(1).max(50),
    price: z.number().min(0),
  })).min(1).max(30),
  total: z.number().min(0),
}).strict();

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "invalidRequest" }, { status: 400 }); }

  const parsed = Schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalidRequest" }, { status: 400 });

  const reference = "QF-" + Date.now().toString(36).toUpperCase().slice(-6);
  console.info(JSON.stringify({
    level: "info", event: "order.requested", reference,
    items: parsed.data.items.length, total: parsed.data.total,
    at: new Date().toISOString(),
  }));

  return NextResponse.json({ ok: true, reference }, { headers: { "Cache-Control": "no-store" } });
}