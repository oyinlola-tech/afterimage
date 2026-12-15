import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { DOCS, docHref, type DocEntry } from "../content/docs";
import { REPOSITORY_URL } from "../content/site";
import { outboundHref } from "./outbound";

export type Heading = { id: string; text: string; depth: number };
export type RenderedDoc = { entry: DocEntry; html: string; headings: Heading[] };

function repositoryRoot(): string {
  let current = process.cwd();
  while (!existsSync(path.join(current, "pnpm-workspace.yaml"))) {
    const parent = path.dirname(current);
    if (parent === current) return process.cwd();
    current = parent;
  }
  return current;
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function resolveHref(href: string, entry: DocEntry): { href: string; external: boolean } {
  if (/^https?:/.test(href)) return { href, external: true };
  if (href.startsWith("#")) return { href, external: false };
  const [target, hash = ""] = href.split("#");
  const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(entry.file), target));
  const match = DOCS.find((doc) => doc.file === resolved);
  if (match) return { href: `${docHref(match.slug)}${hash ? `#${hash}` : ""}`, external: false };
  return { href: `${REPOSITORY_URL}/blob/main/${resolved}`, external: true };
}

function createParser(entry: DocEntry, headings: Heading[]) {
  return new Marked({
    gfm: true,
    renderer: {
      heading(token) {
        const html = this.parser.parseInline(token.tokens);
        const id = slugify(token.text);
        if (token.depth > 1 && token.depth < 4)
          headings.push({ id, text: html.replace(/<[^>]+>/g, ""), depth: token.depth });
        return `<h${token.depth} id="${id}">${html}</h${token.depth}>`;
      },
      link(token) {
        const text = this.parser.parseInline(token.tokens);
        const target = resolveHref(token.href, entry);
        const href = target.external ? outboundHref(target.href) : target.href;
        const rel =
          target.external && href === target.href
            ? ' target="_blank" rel="noopener noreferrer"'
            : "";
        return `<a href="${escapeHtml(href)}"${rel}>${text}</a>`;
      },
      code(token) {
        const label = token.lang === "mermaid" ? "Diagram source (Mermaid)" : token.lang || "Code";
        return `<figure class="doc-code"><figcaption>${escapeHtml(label)}</figcaption><pre><code>${escapeHtml(token.text)}</code></pre></figure>`;
      },
    },
  });
}

export function getDoc(slug: string): RenderedDoc | null {
  const entry = DOCS.find((doc) => doc.slug === slug);
  if (!entry) return null;
  const source = readFileSync(path.join(repositoryRoot(), entry.file), "utf8");
  const headings: Heading[] = [];
  const html = (createParser(entry, headings).parse(source, { async: false }) as string)
    .replaceAll("<table>", '<div class="doc-table"><table>')
    .replaceAll("</table>", "</table></div>");
  return { entry, html, headings };
}

export function getNeighbours(slug: string) {
  const index = DOCS.findIndex((doc) => doc.slug === slug);
  return { previous: DOCS[index - 1] ?? null, next: DOCS[index + 1] ?? null };
}
