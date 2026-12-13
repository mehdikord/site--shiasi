import "server-only";
import { mediaUrl } from "@/lib/media";
import { db } from "./db";

import type { TocItem } from "./rich-render-types";
export type { TocItem };

const decode = (s: string) =>
  s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");

/**
 * Prepares stored (already sanitized) rich-text HTML for rendering:
 * - images/videos embedded from the media library carry `data-media-id`; their
 *   `src` is re-pointed to the file's current path (files may be moved/renamed)
 *   and removed media are dropped;
 * - images get lazy loading;
 * - returns a table of contents built from h2/h3 ids.
 * Call it inside a `use cache` scope tagged with "media".
 */
export async function renderRichText(html: string): Promise<{ html: string; toc: TocItem[] }> {
  const ids = [...html.matchAll(/data-media-id="(\d{1,18})"/g)].map((m) => BigInt(m[1]));
  const media = ids.length ? await db.media.findMany({ where: { id: { in: [...new Set(ids)] } }, select: { id: true, path: true } }) : [];
  const paths = new Map(media.map((m) => [String(m.id), mediaUrl(m.path)]));

  const out = html.replace(/<(img|video)\b[^>]*>/g, (tag, name: string) => {
    const id = /data-media-id="(\d{1,18})"/.exec(tag)?.[1];
    let t = tag;
    if (id) {
      const url = paths.get(id);
      if (!url) return name === "video" ? "<video>" : ""; // media deleted
      t = /\ssrc="[^"]*"/.test(t) ? t.replace(/\ssrc="[^"]*"/, ` src="${url}"`) : t.replace(`<${name}`, `<${name} src="${url}"`);
    }
    if (name === "img" && !/\sloading=/.test(t)) t = t.replace("<img", '<img loading="lazy" decoding="async"');
    if (name === "video" && !/\spreload=/.test(t)) t = t.replace("<video", '<video preload="metadata"');
    return t;
  });

  const toc: TocItem[] = [];
  for (const m of out.matchAll(/<h([23])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const text = decode(m[3].replace(/<[^>]+>/g, "")).trim();
    if (text) toc.push({ level: Number(m[1]) as 2 | 3, id: m[2], text });
  }
  return { html: out, toc };
}
