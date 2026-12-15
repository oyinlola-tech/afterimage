import Link from "next/link";
import { DOC_GROUPS, DOCS, docHref } from "../../content/docs";
import { REPOSITORY_URL } from "../../content/site";
import { outboundHref } from "../../lib/outbound";
import { getNeighbours, type RenderedDoc } from "../../lib/docs";
import { Icon } from "../icon";

function DocNav({ active }: { active: string }) {
  return (
    <nav className="docs-nav" aria-label="Documentation">
      {DOC_GROUPS.map((group) => (
        <div key={group} className="docs-nav-group">
          <p className="docs-nav-label">{group}</p>
          <ul>
            {DOCS.filter((doc) => doc.group === group).map((doc) => (
              <li key={doc.slug}>
                <Link
                  href={docHref(doc.slug)}
                  aria-current={doc.slug === active ? "page" : undefined}
                >
                  {doc.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function DocIndex() {
  return (
    <ul className="docs-index">
      {DOCS.filter((doc) => doc.slug).map((doc) => (
        <li key={doc.slug}>
          <Link href={docHref(doc.slug)}>
            <span className="docs-index-group">{doc.group}</span>
            <span className="docs-index-title">{doc.title}</span>
            <span className="docs-index-summary">{doc.summary}</span>
            <Icon name="arrow" size={16} />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function DocView({ doc, showIndex = false }: { doc: RenderedDoc; showIndex?: boolean }) {
  const { previous, next } = getNeighbours(doc.entry.slug);
  return (
    <div className="docs shell">
      <DocNav active={doc.entry.slug} />
      <article className="docs-article">
        <p className="docs-eyebrow">{doc.entry.group}</p>
        <p className="docs-status">
          Concept documentation · Commands, screens and workflows are illustrative, not operational.
        </p>
        <div className="doc-prose" dangerouslySetInnerHTML={{ __html: doc.html }} />
        {showIndex ? <DocIndex /> : null}
        <div className="docs-pager">
          {previous ? (
            <Link href={docHref(previous.slug)} className="docs-pager-link">
              <span>Previous</span>
              {previous.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={docHref(next.slug)} className="docs-pager-link is-next">
              <span>Next</span>
              {next.title}
            </Link>
          ) : null}
        </div>
        <a
          className="docs-source"
          href={outboundHref(`${REPOSITORY_URL}/blob/main/${doc.entry.file}`)}
        >
          Edit this page on GitHub
          <Icon name="arrow-up-right" size={14} />
        </a>
      </article>
      {doc.headings.length > 0 ? (
        <aside className="docs-toc" aria-label="On this page">
          <p className="docs-nav-label">On this page</p>
          <ul>
            {doc.headings.map((heading) => (
              <li key={heading.id} data-depth={heading.depth}>
                <a href={`#${heading.id}`}>{heading.text}</a>
              </li>
            ))}
          </ul>
        </aside>
      ) : null}
    </div>
  );
}
