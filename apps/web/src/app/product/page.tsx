import type { Metadata } from "next";
import { LinkCards } from "../../components/pages/link-cards";
import { PageHero } from "../../components/pages/page-hero";
import { PRODUCT_PAGES, productHref } from "../../content/product-pages";
import { LINKS } from "../../content/site";

export const metadata: Metadata = { title: "Product — Afterimage" };

export default function ProductIndexPage() {
  return (
    <>
      <PageHero
        eyebrow="Product"
        icon="layers"
        title="One product vision, two interface concepts"
        subtitle="Explore proposed dashboard and CLI screens for a shared lineage, deletion and verification workflow. These are design previews, not working applications."
        primary={{ label: "Explore the dashboard concept", href: LINKS.dashboard }}
        secondary={{ label: "Explore the CLI concept", href: LINKS.cli }}
      />
      <LinkCards
        cards={PRODUCT_PAGES.map((item) => ({
          href: productHref(item.slug),
          icon: item.icon,
          eyebrow: item.kind,
          title: item.name,
          body: item.title,
        }))}
      />
    </>
  );
}
