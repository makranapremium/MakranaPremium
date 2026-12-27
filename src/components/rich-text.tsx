/* eslint-disable @next/next/no-img-element */
import { Fragment, type ReactNode } from "react";
import { isImageUrl, isSafeUrl } from "@/cms/fields";

/**
 * Renders editor content on the server, so Google sees the text in the page
 * source. Only known node types are output and unsafe links are dropped.
 */
export default function RichText({ content, className = "blog-content" }: { content: any; className?: string }) {
  if (!content?.content?.length) return null;
  return <div className={className}>{nodes(content.content)}</div>;
}

const nodes = (list: any[] = []): ReactNode => list.map((n, i) => <Fragment key={i}>{node(n)}</Fragment>);

function node(n: any): ReactNode {
  const kids = n.content ? nodes(n.content) : null;
  switch (n.type) {
    case "text": return (n.marks ?? []).reduce(mark, n.text as ReactNode);
    case "paragraph": return <p>{kids ?? <br />}</p>;
    case "heading": return n.attrs?.level >= 3 ? <h3>{kids}</h3> : <h2>{kids}</h2>;
    case "bulletList": return <ul>{kids}</ul>;
    case "orderedList": return <ol start={n.attrs?.start || 1}>{kids}</ol>;
    case "listItem": return <li>{kids}</li>;
    case "blockquote": return <blockquote>{kids}</blockquote>;
    case "codeBlock": return <pre><code>{kids}</code></pre>;
    case "horizontalRule": return <hr />;
    case "hardBreak": return <br />;
    case "image": return typeof n.attrs?.src === "string" && (isImageUrl(n.attrs.src) || /^https:\/\//.test(n.attrs.src)) ? <img src={n.attrs.src} alt={n.attrs.alt || ""} loading="lazy" /> : null;
    default: return kids;
  }
}

function mark(inner: ReactNode, m: any): ReactNode {
  switch (m.type) {
    case "bold": return <strong>{inner}</strong>;
    case "italic": return <em>{inner}</em>;
    case "underline": return <u>{inner}</u>;
    case "strike": return <s>{inner}</s>;
    case "code": return <code>{inner}</code>;
    case "link": {
      const href = String(m.attrs?.href ?? "");
      if (!isSafeUrl(href)) return inner;
      return <a href={href} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{inner}</a>;
    }
    default: return inner;
  }
}
