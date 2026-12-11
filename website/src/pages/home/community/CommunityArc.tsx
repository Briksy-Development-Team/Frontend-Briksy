import type { MutableRefObject } from "react";
import { ARC_DASHES, ARC_ICONS, ARC_POINTS } from "./communityData";

type Props = {
  className?: string;
  dashRefs: MutableRefObject<(SVGLineElement | null)[]>;
  iconRefs: MutableRefObject<(SVGGElement | null)[]>;
};

const CommunityArc = ({ className = "", dashRefs, iconRefs }: Props) => (
  <svg viewBox="-10 0 1020 410" className={`pointer-events-none ${className}`}>
    <defs>
      <filter id="arc-icon-white">
        <feFlood floodColor="white" />
        <feComposite in2="SourceAlpha" operator="in" />
      </filter>
    </defs>

    {ARC_DASHES.map((dash, i) => (
      <line
        key={i}
        ref={(el) => { dashRefs.current[i] = el; }}
        x1={dash.from.x}
        y1={dash.from.y}
        x2={dash.to.x}
        y2={dash.to.y}
        stroke="#C4A27F"
        strokeWidth="4"
        strokeLinecap="round"
      />
    ))}

    {ARC_ICONS.map((icon, i) => (
      <g key={i} transform={`translate(${ARC_POINTS[i].x} ${ARC_POINTS[i].y})`}>
        <g ref={(el) => { iconRefs.current[i] = el; }}>
          <circle r="40" fill="#8B6B4E" />
          <image href={icon} x="-20" y="-20" width="40" height="40" filter="url(#arc-icon-white)" />
        </g>
      </g>
    ))}
  </svg>
);

export default CommunityArc;