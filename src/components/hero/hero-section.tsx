import { HERO } from "../../content/sections";
import { ButtonLink } from "../button-link";
import { HeroCollage } from "./hero-collage";
import { HeroParticles } from "./hero-particles";
import { DashboardWindow } from "./dashboard-window";

export function HeroSection() {
  return (
    <section className="hero" id="top">
      <HeroParticles />
      <div className="hero-copy">
        <h1 className="text-h1 hero-title">
          {HERO.title[0]}
          <br />
          {HERO.title[1]}
        </h1>
        <p className="hero-subtitle">{HERO.subtitle}</p>
        <div className="hero-actions" id="hero-actions">
          <ButtonLink href={HERO.primary.href} id="homepage-hero-primary">
            {HERO.primary.label}
          </ButtonLink>
          <ButtonLink href={HERO.secondary.href} variant="secondary" id="homepage-hero-secondary">
            {HERO.secondary.label}
          </ButtonLink>
        </div>
      </div>
      <div className="hero-collage-wrap">
        <HeroCollage />
      </div>
      <div className="hero-mobile" aria-hidden="true">
        <div className="hero-mobile-stage">
          <DashboardWindow standalone />
        </div>
      </div>
    </section>
  );
}
