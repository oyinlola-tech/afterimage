import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocView } from "../../../components/docs/doc-view";
import { DOCS } from "../../../content/docs";
import { getDoc } from "../../../lib/docs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return DOCS.filter((doc) => doc.slug).map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const entry = DOCS.find((doc) => doc.slug === slug);
  return { title: `${entry?.title ?? "Documentation"} — Afterimage`, description: entry?.summary };
}

export default async function DocPage({ params }: Props) {
  const { slug } = await params;
  const doc = getDoc(slug);
  if (!doc) notFound();
  return <DocView doc={doc} />;
}
