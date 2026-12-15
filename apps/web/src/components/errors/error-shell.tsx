import { SiteHeader } from "../header/site-header";

export function ErrorShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="error-main">{children}</main>
    </>
  );
}
