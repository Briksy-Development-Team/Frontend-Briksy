import Community from "./community/Community";
import Contact from "../../components/contact/Contact";
import Blogs from "./blogs/Blogs";
import ImageAnimation from "./imageanimation/ImageAnimation";
import {
  BuilderListSection,
  PropertyListSection,
  AgentListSection,
  ServiceListSection,
} from "./FeaturedSections";
import AppPreview from "../../components/app-preview/AppPreview";
import Heroone from "../../components/hero/Heroone";
import { useEffect, useState } from "react";
import { useIsMobileApp } from "../../utils/platform";
import AppHome from "../../mobile_app/pages/home/AppHome";
import { ShortsSection, type ShortItem } from "../../components/shorts";
import { getHomeReels } from "../../api/seeker/home.api";

const Home = () => {
  const isApp = useIsMobileApp();
  const [homeReels, setHomeReels] = useState<ShortItem[]>([]);
  const [homeReelsLoading, setHomeReelsLoading] = useState(true);

  useEffect(() => {
    getHomeReels()
      .then(setHomeReels)
      .catch(() => setHomeReels([]))
      .finally(() => setHomeReelsLoading(false));
  }, []);

  if (isApp) {
    return <AppHome homeReels={homeReels} homeReelsLoading={homeReelsLoading} />;
  }

  return (
    <div className="min-h-screen  overflow-hidden   ">
      <Heroone />
      <div className="w-full  bg-white">
        <ImageAnimation />
      </div>
      <Community />
      <div className="w-full  py-10 bg-white">
        <PropertyListSection fadeColor="var(--color-white)" />
      </div>
      <div className="w-full  py-10 bg-cream">
        <AgentListSection fadeColor="var(--color-cream)" />
      </div>
      <div className="w-full  py-10 bg-white">
        <BuilderListSection fadeColor="var(--color-white)" />
      </div>
      <div className="w-full  py-10 bg-cream">
        <ServiceListSection fadeColor="var(--color-cream)" />
      </div>
      {(homeReelsLoading || homeReels.length > 0) && (
        <ShortsSection items={homeReels} isLoading={homeReelsLoading} />
      )}
      <div className="w-full mt-10 py-10 bg-linen-tint">
        <Blogs />
        <Contact />
      </div>
      <div className="w-full py-10 bg-white">
        <AppPreview />
      </div>
    </div>
  );
};

export default Home;
