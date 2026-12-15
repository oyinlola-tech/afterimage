"use client";

import Link from "next/link";
import { useState } from "react";
import { HEADER_ACTIONS } from "../../content/site";
import { ButtonLink } from "../button-link";
import { Icon } from "../icon";
import { Logo } from "../logo";
import { DesktopNav } from "./desktop-nav";
import { MobileMenu } from "./mobile-menu";
import { useHeaderState } from "./use-header-state";

export function SiteHeader() {
  const { scrolled, showCta } = useHeaderState("hero-actions");
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="site-header" data-scrolled={scrolled}>
      <div className="site-header-bg" aria-hidden="true" />
      <div className="shell site-header-inner">
        <Link href="/" className="site-logo" aria-label="Afterimage home">
          <Logo />
        </Link>
        <DesktopNav />
        <div className="header-actions">
          <ButtonLink
            href={HEADER_ACTIONS.primary.href}
            size="sm"
            className={`header-cta ${showCta ? "is-visible" : ""}`}
            id="nav-bar-primary"
            tabIndex={showCta ? 0 : -1}
          >
            {HEADER_ACTIONS.primary.label}
          </ButtonLink>
          <ButtonLink href={HEADER_ACTIONS.secondary.href} size="sm" variant="secondary">
            {HEADER_ACTIONS.secondary.label}
          </ButtonLink>
        </div>
        <button
          type="button"
          className="menu-button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen(true)}
        >
          <span className="sr-only">Open main menu</span>
          <Icon name="menu" size={24} />
        </button>
      </div>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}
