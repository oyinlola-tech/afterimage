import Link from "next/link";
import { COPY_LOCATIONS } from "../../content/sections";
import { LINKS } from "../../content/site";

const STYLES = ["is-sans", "is-serif", "is-mono", "is-wide", "is-script", "is-sans-light"];

export function CopyWall() {
  return (
    <section className="copy-wall shell" aria-label="Where copies of deleted data hide">
      <ul className="copy-wall-grid">
        {COPY_LOCATIONS.map((label, index) => (
          <li key={label}>
            <Link href={LINKS.lineage} className={`copy-mark ${STYLES[index % STYLES.length]}`}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <hr className="copy-wall-rule" />
    </section>
  );
}
