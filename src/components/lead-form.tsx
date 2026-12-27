"use client";

import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/** Sends any enquiry form to the lead inbox. Throws with a message the visitor can act on. */
export async function submitLead(form: HTMLFormElement, extra: { source: string; elapsed: number; product?: string; collection?: string }) {
  const data = Object.fromEntries(new FormData(form));
  const response = await fetch("/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, ...extra, pageUrl: window.location.pathname }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok) throw new Error(result?.error || "Sorry, we couldn't send your enquiry. Please try again.");
}

/** Milliseconds since the form appeared, used to spot spam robots. */
export function useElapsed() {
  const start = useRef(0);
  useEffect(() => { start.current = Date.now(); }, []);
  return () => Date.now() - start.current;
}

/** Optional location fields plus a hidden trap field that only robots fill in. */
export function LeadExtras({ disabled, prefix }: { disabled?: boolean; prefix: string }) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-3">
        {[["city", "City", "address-level2"], ["state", "State", "address-level1"], ["country", "Country", "country-name"]].map(([name, label, auto]) => (
          <div key={name} className="space-y-2">
            <label htmlFor={`${prefix}-${name}`} className="text-sm font-medium text-zinc-800">{label} <span className="font-normal text-zinc-500">(optional)</span></label>
            <Input id={`${prefix}-${name}`} name={name} autoComplete={auto} maxLength={80} disabled={disabled} className="h-12 border-zinc-200 bg-zinc-50 focus-visible:ring-amber-500" />
          </div>
        ))}
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor={`${prefix}-website`}>Leave this empty</label>
        <input id={`${prefix}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>
    </>
  );
}

/** Enquiry form on product pages. */
export function ProductEnquiry({ product, collection }: { product: string; collection: string }) {
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const elapsed = useElapsed();
  const busy = state === "sending";

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setState("sending");
    setError("");
    try {
      await submitLead(form, { source: "Product page", elapsed: elapsed(), product, collection });
      form.reset();
      setState("sent");
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  };

  if (state === "sent") {
    return <div role="status" className="border border-[#D9CDBB] bg-white p-6 text-sm leading-7 text-[#51473D]"><p className="font-serif text-xl">Thank you for your enquiry.</p><p className="mt-2">We have received your message about {product} and will get back to you shortly.</p></div>;
  }
  const field = "h-12 rounded-none border-[#D9CDBB] bg-white focus-visible:ring-[#AA9276]";
  return (
    <form onSubmit={onSubmit} className="relative space-y-4 border border-[#E4DDD2] bg-white/60 p-5 sm:p-7">
      <p className="font-serif text-xl text-[#40372F]">Send an enquiry</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label htmlFor="pe-name" className="mb-1 block text-xs text-[#6F6457]">Full name</label><Input id="pe-name" name="name" required minLength={2} maxLength={100} autoComplete="name" disabled={busy} className={field} /></div>
        <div><label htmlFor="pe-phone" className="mb-1 block text-xs text-[#6F6457]">Phone number</label><Input id="pe-phone" name="phone" type="tel" required maxLength={30} autoComplete="tel" disabled={busy} className={field} /></div>
        <div><label htmlFor="pe-email" className="mb-1 block text-xs text-[#6F6457]">Email (optional)</label><Input id="pe-email" name="email" type="email" maxLength={150} autoComplete="email" disabled={busy} className={field} /></div>
        <div><label htmlFor="pe-city" className="mb-1 block text-xs text-[#6F6457]">City (optional)</label><Input id="pe-city" name="city" maxLength={80} autoComplete="address-level2" disabled={busy} className={field} /></div>
      </div>
      <div><label htmlFor="pe-message" className="mb-1 block text-xs text-[#6F6457]">Your enquiry</label><Textarea id="pe-message" name="message" required minLength={10} maxLength={5000} disabled={busy} placeholder="Size, quantity, finish, delivery city..." className="min-h-28 rounded-none border-[#D9CDBB] bg-white focus-visible:ring-[#AA9276]" /></div>
      <div className="absolute -left-[9999px]" aria-hidden="true"><label htmlFor="pe-website">Leave this empty</label><input id="pe-website" name="website" tabIndex={-1} autoComplete="off" /></div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <Button type="submit" disabled={busy} className="h-13 w-full rounded-none bg-[#55483B] text-xs tracking-[0.12em] hover:bg-[#40372F]">{busy ? "SENDING..." : <>SEND ENQUIRY <Send className="ml-2 h-4 w-4" /></>}</Button>
    </form>
  );
}
