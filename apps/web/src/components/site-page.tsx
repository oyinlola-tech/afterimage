import { AnnouncementBar } from "./header/announcement-bar";
import { SiteHeader } from "./header/site-header";
import { FinalCta } from "./sections/final-cta";
import { SiteFooter } from "./sections/site-footer";

export function SitePage({
  children,
  mainClassName,
}: {
  children: React.ReactNode;
  mainClassName?: string;
}) {
  return (
    <>
      <AnnouncementBar />
      <SiteHeader />
      <main className={mainClassName}>{children}</main>
      <div className="cta-footer">
        <FinalCta />
        <SiteFooter />
      </div>
    </>
  );
}
