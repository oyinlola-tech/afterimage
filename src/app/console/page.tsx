import type { Metadata } from "next";
import { DashboardWindow } from "../../components/hero/dashboard-window";
import { SitePage } from "../../components/site-page";

export const metadata: Metadata = { title: "Workspace preview — Afterimage" };

export default function ConsolePage() {
  return (
    <SitePage>
      <section className="shell section-width">
        <h1 className="text-h2">Workspace preview</h1>
        <p className="text-secondary">Illustrative dashboard with synthetic data.</p>
        <DashboardWindow standalone />
      </section>
    </SitePage>
  );
}
