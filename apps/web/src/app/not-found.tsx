import type { Metadata } from "next";
import { HomeLink, SecondaryLinks } from "../components/errors/error-actions";
import { ErrorScene } from "../components/errors/error-scene";
import { ErrorShell } from "../components/errors/error-shell";
import { ERROR_PAGES } from "../content/errors";

export const metadata: Metadata = { title: "Page not found — Afterimage" };

export default function NotFound() {
  return (
    <ErrorShell>
      <ErrorScene copy={ERROR_PAGES["404"]}>
        <HomeLink />
        <SecondaryLinks />
      </ErrorScene>
    </ErrorShell>
  );
}
