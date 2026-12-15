import { SitePage } from "../../components/site-page";

export default function DocsLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SitePage mainClassName="docs-main">{children}</SitePage>;
}
