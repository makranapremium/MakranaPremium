import Link from "next/link";

export default function Stat({ label, value, note, href }: { label: string; value: number | string; note?: string; href?: string }) {
  const inner = <><p className="text-sm text-stone-600">{label}</p><p className="mt-1 font-serif text-3xl text-charcoal">{value}</p>{note && <p className="mt-1 text-xs text-stone-500">{note}</p>}</>;
  const cls = "block rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(28,26,23,0.05)]";
  return href ? <Link href={href} className={cls + " transition hover:border-gold"}>{inner}</Link> : <div className={cls}>{inner}</div>;
}
