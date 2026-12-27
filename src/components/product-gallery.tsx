"use client";

import { useState } from "react";
import Image from "next/image";

export default function ProductGallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  const main = images[active] ?? images[0];
  if (!main) return null;
  return (
    <div>
      <div className="relative bg-[#EEEAE2] p-3 sm:p-5">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#E9E4DB]">
          <Image src={main.url} alt={main.alt || name} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover transition-transform duration-700 hover:scale-[1.03]" />
        </div>
        <span className="absolute bottom-8 left-8 bg-[#F8F6F1]/90 px-4 py-2 text-[9px] tracking-[0.2em] text-[#716252]">HANDCRAFTED WITH CARE</span>
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
          {images.map((img, i) => (
            <button key={i} type="button" onClick={() => setActive(i)} aria-label={`Show photo ${i + 1} of ${images.length}`} aria-pressed={i === active} className={`relative h-20 w-20 shrink-0 overflow-hidden border-2 ${i === active ? "border-[#AA9276]" : "border-transparent"}`}>
              <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
