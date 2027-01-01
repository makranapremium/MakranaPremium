import { Card, CardContent } from "@/components/ui/card";
import { cleanFaqs } from "@/cms/faq";

/** FAQ section in the style of the Contact page. Shows nothing when there are no questions. */
export default function FaqSection({ title, text, items }: { title?: string; text?: string; items: unknown }) {
  const faqs = cleanFaqs(items);
  if (!faqs.length) return null;
  return (
    <section className="border-t border-zinc-200 bg-zinc-50 px-6 py-20">
      <div className="mx-auto max-w-4xl">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-amber-600">FAQ</p>
          <h2 className="mt-2 text-3xl font-bold text-zinc-900">{title || "Frequently Asked Questions"}</h2>
          {text && <p className="mt-3 text-zinc-500">{text}</p>}
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {faqs.map((f) => (
            <Card key={f.question} className="border-zinc-200 bg-white shadow-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-zinc-900">{f.question}</h3>
                <p className="mt-3 whitespace-pre-line text-sm leading-6 text-zinc-500">{f.answer}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}