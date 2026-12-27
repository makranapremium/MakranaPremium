import { ArrowRight, Clock, Facebook, Globe, Heart, Instagram, Linkedin, Mail, MapPin, Phone, ReceiptText, Twitter, Youtube, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Data } from "@/cms/fields";
import { telHref } from "@/cms/settings";

const SOCIAL: [RegExp, LucideIcon, string][] = [
  [/instagram/i, Instagram, "from-pink-500 to-purple-600"], [/facebook/i, Facebook, "from-blue-600 to-blue-700"], [/youtu/i, Youtube, "from-red-600 to-red-700"],
  [/linkedin/i, Linkedin, "from-sky-600 to-sky-800"], [/twitter|x\.com/i, Twitter, "from-gray-600 to-gray-800"],
];
const row = "text-gray-300 hover:text-yellow-400 transition-colors flex items-center group text-sm sm:text-base";
const title = "text-lg sm:text-xl font-semibold text-white mb-4 sm:mb-6";

const Column = ({ heading, links }: { heading: string; links: Data[] }) => (
  <div>
    <h2 className={title}>{heading}</h2>
    <ul className="space-y-2 sm:space-y-3">
      {links.map((l, i) => (
        <li key={i}><Link href={l.url} className={row}><ArrowRight className="w-3 h-3 mr-2 opacity-0 group-hover:opacity-100 transition-opacity" /><span className="capitalize">{l.label}</span></Link></li>
      ))}
    </ul>
  </div>
);
const Line = ({ icon: I, children }: { icon: LucideIcon; children: ReactNode }) => (
  <div className="flex items-start space-x-3"><I className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400 mt-1 shrink-0" />{children}</div>
);

export default function Footer({ footer: f, business: b, collections }: { footer: Data; business: Data; collections: Data[] }) {
  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
      {f.ctaEnabled && f.ctaText && (
        <div className="border-b border-gray-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xl font-semibold">{f.ctaText}</p>
            {f.ctaLabel && <Link href={f.ctaUrl || "/contact"} className="rounded-md bg-amber-600 px-6 py-3 font-medium hover:bg-amber-700">{f.ctaLabel}</Link>}
          </div>
        </div>
      )}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10 sm:gap-12 lg:gap-16">
          <div>
            {f.logo && <Image src={f.logo} alt={f.name} width={72} height={72} className="mb-4 rounded-full" />}
            <p className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">{f.name}</p>
            <p className="mt-2 sm:mt-3 mb-6 sm:mb-8 text-gray-300 text-sm sm:text-base leading-relaxed whitespace-pre-line">{f.about}</p>
            {f.showContact && (
              <address className="space-y-3 text-sm sm:text-base not-italic text-gray-300">
                <Line icon={Phone}><a href={telHref(b.phone)} className="hover:text-white">{b.phone}</a></Line>
                {b.email && <Line icon={Mail}><a href={`mailto:${b.email}`} className="hover:text-white break-all">{b.email}</a></Line>}
                <Line icon={MapPin}><span className="leading-relaxed">{b.street}<br />{[b.street2, `${b.city} - ${b.postcode}`].filter(Boolean).join(", ")}</span></Line>
                {b.hours && <Line icon={Clock}><span>{b.hours}</span></Line>}
              </address>
            )}
            {f.showGst && b.gst && <div className="mt-3 text-sm sm:text-base text-gray-300"><Line icon={ReceiptText}><span>GSTIN: {b.gst}</span></Line></div>}
          </div>
          {f.links?.length > 0 && <Column heading={f.linksTitle} links={f.links} />}
          {f.showCollections && collections.length > 0 && <Column heading="Collections" links={collections.map((c) => ({ label: c.name, url: `/collections/${c.slug}` }))} />}
          {(f.columns ?? []).map((c: Data, i: number) => <Column key={i} heading={c.title} links={c.links ?? []} />)}
          <div>
            {f.services?.length > 0 && (
              <>
                <h2 className={title}>{f.servicesTitle}</h2>
                <ul className="space-y-2 sm:space-y-3 mb-6">{f.services.map((s: string) => <li key={s} className="text-gray-300 flex items-center text-sm sm:text-base"><ArrowRight className="w-3 h-3 mr-2 text-yellow-400" />{s}</li>)}</ul>
              </>
            )}
            {f.showSocial && b.social?.length > 0 && (
              <>
                <h2 className="text-sm sm:text-lg font-medium text-white mb-2 sm:mb-4">Follow Us</h2>
                <div className="flex space-x-3 sm:space-x-4">
                  {b.social.map((s: Data, i: number) => {
                    const [, I, bg] = SOCIAL.find(([re]) => re.test(s.url)) ?? [null, Globe, "from-gray-600 to-gray-700"];
                    return <a key={i} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className={`w-10 h-10 bg-gradient-to-r ${bg} rounded-full flex items-center justify-center hover:scale-110 transition-transform`}><I className="w-5 h-5 text-white" /></a>;
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 flex flex-col sm:flex-row justify-between items-center gap-2 text-sm sm:text-base text-gray-400">
          <span>{String(f.copyright).replace("{year}", String(new Date().getFullYear()))}</span>
          <span className="flex items-center gap-1">Made with <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-red-500 fill-current" aria-label="love" /> in Rajasthan</span>
        </div>
      </div>
    </footer>
  );
}
