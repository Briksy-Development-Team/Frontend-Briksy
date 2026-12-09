import { useEffect, useState } from "react";
import DesktopCommunity from "./DesktopCommunity";
import MobileCommunity from "./MobileCommunity";

const Community = () => {
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 48rem)").matches
  );

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 48rem)");
    const onChange = () => setIsDesktop(mql.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  if (isDesktop) {
    return (
      <div className="bg-[#F0EAE5]">
        <DesktopCommunity />
      </div>
    );
  }

  return <>
    <div className="bg-[#F0EAE5]">

      <MobileCommunity />
    </div>
  </>;
};

export default Community;