import AppHomeHero from "../../components/home/AppHomeHero";
import AppVerifiedPromo from "../../components/home/AppVerifiedPromo";
// import AppPopularNearYou from "../../components/home/AppPopularNearYou";
import {
  BuilderListSection,
  PropertyListSection,
  AgentListSection,
  ServiceListSection,
} from "../../../pages/home/FeaturedSections";
import AppShorts from "../../components/home/AppShorts";
import type { ShortItem } from "../../../components/shorts/types";

interface AppHomeProps {
  homeReels: ShortItem[];
  homeReelsLoading: boolean;
}

export default function AppHome({ homeReels, homeReelsLoading }: AppHomeProps) {
  return (
    <div className="min-h-screen  pb-24 font-helvetica select-none">
      <AppHomeHero />

      <div className="relative z-20 -mt-7 bg-cream rounded-t-[28px] px-4 pt-3 space-y-6 max-w-5xl mx-auto shadow-[-2px_0_12px_rgba(0,0,0,0.06)]">
        <div className="mx-auto w-18 h-1 rounded-full bg-primary-brown" />

        <AppVerifiedPromo />
        {/* <AppPopularNearYou /> */}
        <div className="w-full  ">
          <PropertyListSection fadeColor="var(--color-cream)" />
        </div>
        <div className="w-full  ">
          <AgentListSection fadeColor="var(--color-cream)" />
        </div>
        <div className="w-full   ">
          <BuilderListSection fadeColor="var(--color-cream)" />
        </div>
        <div className="w-full   ">
          <ServiceListSection fadeColor="var(--color-cream)" />
        </div>

        {(homeReelsLoading || homeReels.length > 0) && (
          <AppShorts items={homeReels} isLoading={homeReelsLoading} />
        )}
      </div>
    </div>
  );
}
