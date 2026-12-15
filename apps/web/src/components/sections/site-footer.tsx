import Link from "next/link";
import { FOOTER } from "../../content/sections";
import { FOOTER_COLUMNS, LINKS } from "../../content/site";
import { SmartLink } from "../button-link";
import { outboundHref } from "../../lib/outbound";
import { Icon } from "../icon";
import { LogoMark } from "../logo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <Link href={LINKS.home} aria-label="Afterimage home">
          <LogoMark size={28} invert />
        </Link>
        <div className="footer-meta">
          <a href={outboundHref(LINKS.repository)} className="footer-social">
            <Icon name="github" size={20} />
            <span className="sr-only">GitHub</span>
          </a>
          <p>{FOOTER.copyright}</p>
          <p>{FOOTER.note}</p>
        </div>
      </div>
      {FOOTER_COLUMNS.map((column) => (
        <div key={column.label} className="footer-column">
          <p className="footer-title">{column.label}</p>
          {column.items.map((item) => (
            <SmartLink key={item.label} href={item.href} className="footer-link">
              {item.label}
            </SmartLink>
          ))}
        </div>
      ))}
    </footer>
  );
}
