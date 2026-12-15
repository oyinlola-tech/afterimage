"use client";

import { useEffect } from "react";
import { HomeLink, SecondaryLinks } from "../components/errors/error-actions";
import { ErrorScene } from "../components/errors/error-scene";
import { ErrorShell } from "../components/errors/error-shell";
import { ERROR_PAGES } from "../content/errors";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorShell>
      <ErrorScene copy={ERROR_PAGES["500"]}>
        <button type="button" className="error-home" onClick={() => retry()}>
          Try again.
        </button>
        <HomeLink label="Or take me home." />
        <SecondaryLinks />
      </ErrorScene>
    </ErrorShell>
  );
}
