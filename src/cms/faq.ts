import type { Data, Field } from "./fields";

export interface FaqItem { question: string; answer: string }

/** Question list stored on a single page or collection. */
export const faqList = (name: string, extra: Partial<Field> = {}): Field => ({
  name, label: "Questions", type: "list", itemLabel: "question", full: true,
  fields: [
    { name: "question", label: "Question", type: "text", required: true, full: true },
    { name: "answer", label: "Answer", type: "textarea", required: true, full: true },
  ],
  ...extra,
});

/** Complete questions only, each one once. The page and its schema both use this, so they always match. */
export function cleanFaqs(list: unknown): FaqItem[] {
  const out = new Map<string, FaqItem>();
  for (const x of Array.isArray(list) ? list : []) {
    const question = String(x?.question ?? "").trim();
    const answer = String(x?.answer ?? "").trim();
    if (question && answer && !out.has(question)) out.set(question, { question, answer });
  }
  return [...out.values()];
}

const INLINE = ["text", "hardBreak"];
function textOf(n: Data): string {
  if (n.type === "text") return String(n.text ?? "");
  if (n.type === "hardBreak") return " ";
  const kids: Data[] = n.content ?? [];
  return kids.map(textOf).join(kids.every((k) => INLINE.includes(k.type)) ? "" : " ");
}
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

const FAQ_HEADING = /^(frequently asked questions|faqs?)\b/i;

/**
 * Reads the FAQ section of a blog post: each H3 under the "Frequently asked
 * questions" H2 is a question and the text below it is the answer.
 * Heading levels follow src/components/rich-text.tsx (level 3 and up is an H3).
 */
export function faqsFromContent(doc: unknown): FaqItem[] {
  const found: FaqItem[] = [];
  let inside = false;
  let current: FaqItem | null = null;
  for (const n of ((doc as Data | null)?.content ?? []) as Data[]) {
    const text = tidy(textOf(n));
    if (n.type === "heading" && !(n.attrs?.level >= 3)) {
      if (inside) break;
      inside = FAQ_HEADING.test(text);
    } else if (inside && n.type === "heading") {
      current = { question: text, answer: "" };
      found.push(current);
    } else if (current && text) {
      current.answer = tidy(`${current.answer} ${text}`);
    }
  }
  return cleanFaqs(found);
}