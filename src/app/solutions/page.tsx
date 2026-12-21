import type { Metadata } from "next";
import { LinkCards } from "../../components/pages/link-cards";
import { PageHero } from "../../components/pages/page-hero";
import { SOLUTION_PAGES, solutionHref } from "../../content/solution-pages";
import { LINKS } from "../../content/site";

export const metadata: Metadata = { title: "Solutions — Afterimage" };

export default function SolutionsIndexPage() {
  return (
    <>
      <PageHero
        eyebrow="Solutions"
        icon="shield"
        title="Built for the teams accountable for deletion"
        subtitle="Privacy, security and AI platform teams share one question: what happened to the copies, and what can we honestly conclude?"
        primary={{ label: "See how it works", href: LINKS.howItWorks }}
        secondary={{ label: "Explore scenarios", href: LINKS.scenarios }}
      />
      <LinkCards
        cards={SOLUTION_PAGES.map((item) => ({
          href: solutionHref(item.slug),
          icon: item.icon,
          eyebrow: item.name,
          title: item.title,
          body: item.subtitle,
        }))}
      />
    </>
  );
}
