import { FINAL_CTA } from "../../content/sections";
import { ButtonLink } from "../button-link";

export function FinalCta() {
  return (
    <section className="final-cta" aria-labelledby="final-cta-title">
      <h2 id="final-cta-title" className="text-h1 final-cta-title">
        {FINAL_CTA.title[0]}
        <br />
        {FINAL_CTA.title[1]}
      </h2>
      <p className="final-cta-body">
        {FINAL_CTA.body[0]}
        <br />
        {FINAL_CTA.body[1]}
      </p>
      <div className="final-cta-actions">
        <ButtonLink href={FINAL_CTA.primary.href} variant="secondary">
          {FINAL_CTA.primary.label}
        </ButtonLink>
        <ButtonLink href={FINAL_CTA.secondary.href} variant="invert-outline">
          {FINAL_CTA.secondary.label}
        </ButtonLink>
      </div>
    </section>
  );
}
