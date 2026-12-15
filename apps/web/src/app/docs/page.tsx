import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocView } from "../../components/docs/doc-view";
import { getDoc } from "../../lib/docs";

export const metadata: Metadata = { title: "Documentation — Afterimage" };

export default function DocsIndexPage() {
  const doc = getDoc("");
  if (!doc) notFound();
  return <DocView doc={doc} showIndex />;
}
