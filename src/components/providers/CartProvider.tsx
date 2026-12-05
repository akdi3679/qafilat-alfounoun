"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Icon } from "@/components/ui/icons";
import { formatTND } from "@/lib/utils";

export interface CartLine {
  id: string;
  slug: string;
  nameKey: string;
  price: number;
  image: string;
  qty: number;
}

interface CartCtx {
  lines: CartLine[];
  count: number;
  total: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (id: string, qty: number) => void;
  remove: (id: string) => void;
  clear: () => void;
}

const noop = () => {};

const fallback: CartCtx = {
  lines: [],
  count: 0,
  total: 0,
  open: false,
  setOpen: noop,
  add: noop,
  setQty: noop,
  remove: noop,
  clear: noop,
};

const Ctx = createContext<CartCtx>(fallback);
const KEY = "qafilat.cart";

export function useCart(): CartCtx {
  const c = useContext(Ctx);
  if (process.env.NODE_ENV !== "production" && c === fallback) {
    console.warn(
      "[cart] CartProvider is missing above this component. Wrap your locale layout with <CartProvider> (inside NextIntlClientProvider)."
    );
  }
  return c;
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const t = useTranslations("boutique");
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setLines(JSON.parse(raw) as CartLine[]);
    } catch { /* ignore */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines, ready]);

  const add: CartCtx["add"] = useCallback((line, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.id === line.id);
      if (found) return prev.map((l) => (l.id === line.id ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { ...line, qty }];
    });
    toast.success(t("cart.added"));
    setOpen(true);
  }, [t]);

  const setQty = useCallback((id: string, qty: number) => {
    setLines((prev) => prev.map((l) => (l.id === id ? { ...l, qty: Math.max(1, qty) } : l)));
  }, []);

  const remove = useCallback((id: string) => setLines((prev) => prev.filter((l) => l.id !== id)), []);
  const clear = useCallback(() => setLines([]), []);

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);

  const value = useMemo(
    () => ({ lines, count, total, open, setOpen, add, setQty, remove, clear }),
    [lines, count, total, open, add, setQty, remove, clear]
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <CartDrawer />
    </Ctx.Provider>
  );
}

/* ── Drawer (rendered by the provider, available on every page) ── */
function CartDrawer() {
  const { lines, total, open, setOpen, setQty, remove, clear } = useCart();
  const t = useTranslations("boutique");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, phone, city,
          items: lines.map((l) => ({ id: l.id, slug: l.slug, qty: l.qty, price: l.price })),
          total,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) { toast.error(t("cart.error")); return; }
      setDone(json.reference ?? "—");
      clear();
    } catch {
      toast.error(t("cart.error"));
    } finally {
      setBusy(false);
    }
  };

  const close = () => { setOpen(false); setDone(null); };

  return (
    <div className="fixed inset-0 z-[90] flex justify-end">
      <button type="button" aria-label={t("cart.close")} onClick={close} className="absolute inset-0 bg-dark/50 backdrop-blur-sm" />
      <aside className="relative flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-2xl">
        <header className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
          <h2 className="text-xl font-black text-dark">{t("cart.title")}</h2>
          <button type="button" onClick={close} className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-gray-200">
            <Icon name="close" className="h-4 w-4" />
          </button>
        </header>

        {done ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary/15">
              <Icon name="star" className="h-8 w-8 text-secondary" />
            </span>
            <h3 className="text-2xl font-black text-dark">{t("cart.successTitle")}</h3>
            <p className="text-sm text-gray-600">{t("cart.successText")}</p>
            <p className="rounded-full bg-cream px-5 py-2 font-mono text-sm font-bold text-primary">{done}</p>
            <button type="button" onClick={close} className="mt-2 rounded-full bg-primary px-8 py-3 font-bold text-white">{t("cart.done")}</button>
          </div>
        ) : lines.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <span className="text-5xl">🧺</span>
            <p className="text-gray-500">{t("cart.empty")}</p>
          </div>
        ) : (
          <>
            <ul className="flex-1 space-y-4 p-6">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-4">
                  <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl bg-gray-100">
                    <Image src={l.image} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-dark">{t(l.nameKey)}</p>
                    <p className="text-sm font-black text-primary">{formatTND(l.price)}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button type="button" onClick={() => setQty(l.id, l.qty - 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200">
                        <Icon name="minus" className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{l.qty}</span>
                      <button type="button" onClick={() => setQty(l.id, l.qty + 1)} className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-200">
                        <Icon name="plus" className="h-3 w-3" />
                      </button>
                      <button type="button" onClick={() => remove(l.id)} className="ms-auto text-xs font-bold text-gray-400 hover:text-red-500">
                        {t("cart.remove")}
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <form onSubmit={submit} className="space-y-3 border-t border-gray-100 bg-cream p-6">
              <div className="flex items-center justify-between text-lg font-black text-dark">
                <span>{t("cart.total")}</span><span>{formatTND(total)}</span>
              </div>
              <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t("cart.namePlaceholder")} className="w-full rounded-2xl border border-gray-200 bg-white p-3.5 outline-none focus:border-primary" />
              <input required dir="ltr" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t("cart.phonePlaceholder")} className="w-full rounded-2xl border border-gray-200 bg-white p-3.5 outline-none focus:border-primary" />
              <input required value={city} onChange={(e) => setCity(e.target.value)} placeholder={t("cart.cityPlaceholder")} className="w-full rounded-2xl border border-gray-200 bg-white p-3.5 outline-none focus:border-primary" />
              <button type="submit" disabled={busy} className="w-full rounded-full bg-primary py-4 font-bold text-white shadow-lg transition hover:bg-primary/90 disabled:opacity-50">
                {busy ? t("cart.sending") : t("cart.checkout")}
              </button>
              <p className="text-center text-xs text-gray-500">{t("cart.note")}</p>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}

/* ── Drop this into your navbar ── */
export function CartButton() {
  const { count, setOpen } = useCart();
  const t = useTranslations("boutique");

  if (count === 0) return null;

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-label={t("cart.open")}
      className="relative flex h-10 w-10 items-center justify-center rounded-full  text-dark transition hover:bg-primary hover:text-white"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
        <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
      </svg>
      {count > 0 && (
        <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-black text-white">
          {count}
        </span>
      )}
    </button>
  );
}


