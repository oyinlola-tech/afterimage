import type { Metadata } from "next";
import { HomeLink } from "../../components/errors/error-actions";
import { ErrorScene } from "../../components/errors/error-scene";
import { ErrorShell } from "../../components/errors/error-shell";
import { RedirectCountdown } from "../../components/errors/redirect-countdown";
import { ERROR_PAGES, REDIRECT_COPY } from "../../content/errors";
import { isAllowedOutbound } from "../../lib/outbound";

export const metadata: Metadata = { title: "Redirecting — Afterimage", robots: { index: false } };

type Props = { searchParams: Promise<{ to?: string | string[] }> };

export default async function RedirectPage({ searchParams }: Props) {
  const { to } = await searchParams;
  const target = typeof to === "string" ? to : "";
  if (!isAllowedOutbound(target)) {
    return (
      <ErrorShell>
        <ErrorScene
          copy={{
            ...ERROR_PAGES["400"],
            body: "That link isn’t one we can send you to. Only Afterimage’s own repository links are allowed.",
          }}
        >
          <HomeLink />
        </ErrorScene>
      </ErrorShell>
    );
  }
  return (
    <ErrorShell>
      <ErrorScene
        copy={{
          ...REDIRECT_COPY,
          body: `${REDIRECT_COPY.body} Destination: ${new URL(target).host}${new URL(target).pathname}`,
        }}
      >
        <RedirectCountdown target={target} seconds={5} />
        <HomeLink label="Stay on Afterimage." />
      </ErrorScene>
    </ErrorShell>
  );
}
