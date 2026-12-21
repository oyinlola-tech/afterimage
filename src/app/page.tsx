import { HeroSection } from "../components/hero/hero-section";
import { ProductsSection } from "../components/products/products-section";
import { CopyWall } from "../components/sections/copy-wall";
import { FeaturedScenario } from "../components/sections/featured-scenario";
import { PlatformRings } from "../components/sections/platform-rings";
import { ProblemSolution } from "../components/sections/problem-solution";
import { ScenariosSection } from "../components/sections/scenarios-section";
import { TombstonesSection } from "../components/sections/tombstones-section";
import { SitePage } from "../components/site-page";

export default function HomePage() {
  return (
    <SitePage>
      <HeroSection />
      <CopyWall />
      <FeaturedScenario />
      <ProblemSolution />
      <PlatformRings />
      <TombstonesSection />
      <ProductsSection />
      <ScenariosSection />
    </SitePage>
  );
}
