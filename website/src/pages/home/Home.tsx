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
import { useIsMobileApp } from "../../utils/platform";
import AppHome from "../../mobile_app/pages/home/AppHome";
import { ShortsSection } from "../../components/shorts";

const Home = () => {
  const isApp = useIsMobileApp();

  if (isApp) {
    return <AppHome />;
  }

  return (
    <div className="min-h-screen  overflow-hidden   ">
      <Heroone />
      <div className="w-full  bg-white">
        <ImageAnimation />
      </div>
      <Community />
      <div className="w-full  py-10 bg-white">
        <PropertyListSection fadeColor="#ffffff" />
      </div>
      <div className="w-full  py-10 bg-[#F8F4EE]">
        <AgentListSection fadeColor="#F8F4EE" />
      </div>
      <div className="w-full  py-10 bg-white">
        <BuilderListSection fadeColor="#ffffff" />
      </div>
      <div className="w-full  py-10 bg-[#F8F4EE]">
        <ServiceListSection fadeColor="#F8F4EE" />
      </div>
      <div className="w-full  py-10 bg-white">
        <ShortsSection /></div>
      <div className="w-full mt-10 py-10 bg-[#F0ECE5]">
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
