import "server-only";
import sanitizeHtml from "sanitize-html";
import { slugify } from "@/lib/slug";

const COLOR_RE = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\)|[a-z]{3,20})$/i;
const ALIGN_RE = /^(left|right|center|justify)$/;
const SIZE_RE = /^\d{1,4}(px|%)?$/;

/** Only media served from this site (or https sources) may be embedded. */
const isSafeSrc = (src: string) => /^\/(?!\/)[^\s"'<>]*$/.test(src) || /^https:\/\/[^\s"'<>]+$/.test(src);

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    "p", "br", "hr", "h2", "h3", "h4", "strong", "b", "em", "i", "u", "s", "mark", "span", "sub", "sup", "code", "pre",
    "blockquote", "ul", "ol", "li", "a", "img", "figure", "figcaption", "video",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "colgroup", "col",
  ],
  allowedAttributes: {
    a: ["href", "target", "rel", "title"],
    img: ["src", "alt", "title", "width", "height", "data-media-id", "data-align", "loading"],
    video: ["src", "poster", "controls", "preload", "data-media-id", "width", "height"],
    th: ["colspan", "rowspan", "colwidth", "style"],
    td: ["colspan", "rowspan", "colwidth", "style"],
    col: ["style", "span"],
    mark: ["data-color", "style"],
    span: ["style"],
    p: ["style"],
    h2: ["style", "id"],
    h3: ["style", "id"],
    h4: ["style", "id"],
    li: ["style"],
    blockquote: ["style"],
    table: ["style"],
    figure: ["data-align"],
  },
  allowedStyles: {
    "*": { "text-align": [ALIGN_RE], color: [COLOR_RE], "background-color": [COLOR_RE] },
    td: { "text-align": [ALIGN_RE], "min-width": [SIZE_RE], width: [SIZE_RE] },
    th: { "text-align": [ALIGN_RE], "min-width": [SIZE_RE], width: [SIZE_RE] },
    col: { "min-width": [SIZE_RE], width: [SIZE_RE] },
    table: { "min-width": [SIZE_RE], width: [SIZE_RE] },
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["https"], video: ["https"] },
  allowProtocolRelative: false,
  disallowedTagsMode: "discard",
  transformTags: {
    a: (tagName, attribs) => {
      const href = attribs.href ?? "";
      const external = /^https?:\/\//i.test(href);
      return {
        tagName,
        attribs: {
          ...attribs,
          ...(external ? { target: "_blank", rel: "noopener noreferrer nofollow" } : { target: "", rel: "" }),
        },
      };
    },
    img: (tagName, attribs) => ({ tagName, attribs: { ...attribs, loading: "lazy" } }),
    video: (tagName, attribs) => ({ tagName, attribs: { ...attribs, controls: "controls", preload: "metadata" } }),
  },
  exclusiveFilter: (frame) =>
    (frame.tag === "img" || frame.tag === "video") && !isSafeSrc(frame.attribs.src ?? ""),
};

export type RichTextResult = { html: string; text: string; readingMinutes: number };

/** Sanitizes editor HTML and adds stable ids to headings (for the table of contents). */
export function sanitizeRichText(dirty: string): RichTextResult {
  let html = sanitizeHtml(dirty ?? "", OPTIONS).trim();

  const used = new Set<string>();
  html = html.replace(/<(h[234])([^>]*)>([\s\S]*?)<\/\1>/g, (_m, tag: string, attrs: string, inner: string) => {
    const plain = inner.replace(/<[^>]+>/g, "").trim();
    let id = slugify(plain, 60) || "section";
    let n = 2;
    while (used.has(id)) id = `${slugify(plain, 60)}-${n++}`;
    used.add(id);
    const cleanAttrs = attrs.replace(/\s*id="[^"]*"/g, "");
    return `<${tag}${cleanAttrs} id="${id}">${inner}</${tag}>`;
  });

  // Drop empty trailing paragraphs produced by the editor.
  html = html.replace(/(<p>\s*(<br\s*\/?>)?\s*<\/p>\s*)+$/g, "");

  const text = sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
  const words = text ? text.split(" ").length : 0;
  return { html, text, readingMinutes: Math.max(1, Math.round(words / 200)) };
}

/** Plain text with all markup removed (for excerpts / meta descriptions). */
export function stripHtml(html: string): string {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}
