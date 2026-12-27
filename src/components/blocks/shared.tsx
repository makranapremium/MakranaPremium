import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Award, CheckCircle, Clock, Gem, Hammer, Heart, MessageSquare, Palette, Phone, Ruler, ShieldCheck, Sparkles, Star, Trophy, Truck, Users, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Data } from "@/cms/fields";

const ICONS: Record<string, LucideIcon> = {
  award: Award, users: Users, gem: Gem, clock: Clock, heart: Heart, star: Star, trophy: Trophy, sparkles: Sparkles, shield: ShieldCheck, check: CheckCircle, message: MessageSquare, palette: Palette, hammer: Hammer, truck: Truck, ruler: Ruler, phone: Phone,
};
export function Icon({ name, className }: { name: string; className?: string }) {
  const I = ICONS[name] ?? Gem;
  return <I className={className} aria-hidden />;
}

/** Turns **word** into bold text. */
export const bold = (text: string, cls?: string): ReactNode[] =>
  String(text ?? "").split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className={cls}>{part}</strong> : part));

export const Paragraphs = ({ text, className, strong = "text-gray-900" }: { text: string; className?: string; strong?: string }) => (
  <>{String(text ?? "").split(/\n\s*\n/).filter((p) => p.trim()).map((p, i) => <p key={i} className={className}>{bold(p, strong)}</p>)}</>
);

/** Centered section heading used across the website. */
export function Heading({ data, dark = false, as: Tag = "h2" }: { data: Data; dark?: boolean; as?: "h1" | "h2" }) {
  if (!data.title && !data.highlight && !data.text) return null;
  return (
    <div className="text-center mb-10 sm:mb-14 lg:mb-16">
      {(data.title || data.highlight) && (
        <>
          <Tag className={`text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 ${dark ? "text-white" : "text-gray-900"}`}>
            {data.title} {data.highlight && <span className="block text-amber-600">{data.highlight}</span>}
          </Tag>
          <div className="w-16 sm:w-24 h-1 bg-amber-600 mx-auto rounded-full mb-4 sm:mb-8" />
        </>
      )}
      {data.text && <p className={`text-sm sm:text-base md:text-lg max-w-3xl mx-auto leading-relaxed ${dark ? "text-gray-300" : "text-gray-600"}`}>{bold(data.text)}</p>}
    </div>
  );
}

export function Cta({ label, url, variant = "solid", icon, className = "" }: { label?: string; url?: string; variant?: "solid" | "light" | "outline"; icon?: ReactNode; className?: string }) {
  if (!label || !url) return null;
  const look = {
    solid: "bg-amber-600 hover:bg-amber-700 text-white",
    light: "border-white/30",
    outline: "border-amber-600 text-amber-600 hover:bg-amber-50 bg-transparent",
  }[variant];
  const external = /^https?:/.test(url);
  return (
    <Button asChild size="lg" variant={variant === "solid" ? "default" : "outline"} className={`${look} ${className}`}>
      <Link href={url} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{icon}{label}</Link>
    </Button>
  );
}

/** Shows a quiet marble-toned panel instead of a broken image when no photo is set. */
export function Photo({ src, alt, className, width = 600, height = 500, priority, label }: { src?: string; alt?: string; className?: string; width?: number; height?: number; priority?: boolean; label?: string }) {
  if (src) return <Image src={src} alt={alt || ""} width={width} height={height} className={className} priority={priority} sizes="(max-width: 1024px) 100vw, 600px" />;
  return (
    <div className={`flex min-h-64 items-center justify-center bg-gradient-to-br from-stone-100 via-white to-stone-200 ${className ?? ""}`} aria-hidden>
      {label ? <span className="font-serif text-5xl text-amber-700/70">{label}</span> : <Gem className="h-14 w-14 text-amber-600/40" />}
    </div>
  );
}

export const initials = (name: string) => String(name || "").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();

export function VideoPlayer({ url, title }: { url: string; title: string }) {
  const yt = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/.exec(url);
  if (yt) return <iframe className="aspect-video w-full rounded-2xl shadow-xl" src={`https://www.youtube-nocookie.com/embed/${yt[1]}`} title={title} loading="lazy" allow="encrypted-media; picture-in-picture" allowFullScreen />;
  return <video className="aspect-video w-full rounded-2xl bg-black shadow-xl" src={url} controls preload="metadata" playsInline />;
}
