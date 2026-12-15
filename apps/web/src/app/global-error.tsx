"use client";

import Link from "next/link";
import "./globals.css";
import { ErrorScene } from "../components/errors/error-scene";
import { ERROR_PAGES } from "../content/errors";

export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body>
        <title>Something went wrong — Afterimage</title>
        <main className="error-main">
          <ErrorScene copy={ERROR_PAGES["500"]}>
            <button type="button" className="error-home" onClick={() => retry()}>
              Try again.
            </button>
            <Link className="error-home is-quiet" href="/">
              Or take me home.
            </Link>
          </ErrorScene>
        </main>
      </body>
    </html>
  );
}
