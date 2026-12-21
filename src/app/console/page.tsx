import type { Metadata } from "next";
import { DashboardApp } from "../../dashboard/DashboardApp";

export const metadata: Metadata = { title: "Workspace — Afterimage" };

export default function ConsolePage() {
  return <DashboardApp />;
}
