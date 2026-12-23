import { useId, type MutableRefObject } from "react";
import { ARC_DASHES, ARC_ICONS, ARC_POINTS, ARC_VIEWBOX } from "./communityData";

type Props = {
  className?: string;
  dashRefs: MutableRefObject<(SVGLineElement | null)[]>;
  iconRefs: MutableRefObject<(SVGGElement | null)[]>;
};

const CommunityArc = ({ className = "", dashRefs, iconRefs }: Props) => {
  const uid = useId();
  const filterId = `${uid}-icon-white`;

  return (
    <svg viewBox={ARC_VIEWBOX} className={`pointer-events-none overflow-visible ${className}`}>
      <defs>
        <filter id={filterId}>
          <feFlood style={{ floodColor: "var(--color-stone-border)" }} />
          <feComposite in2="SourceAlpha" operator="in" />
        </filter>
      </defs>

      {ARC_DASHES.map((d, i) => (
        <line
          key={i}
          ref={(el) => {
            dashRefs.current[i] = el;
          }}
          x1={d.x1}
          y1={d.y1}
          x2={d.x2}
          y2={d.y2}
          stroke="var(--color-camel)"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}

      {ARC_ICONS.map((icon, i) => (
        <g key={i} transform={`translate(${ARC_POINTS[i].x} ${ARC_POINTS[i].y})`}>
          <g
            ref={(el) => {
              iconRefs.current[i] = el;
            }}
          >
            <circle r="33" fill="var(--color-muted-brown)" />
            <image href={icon} x="-16" y="-16" width="32" height="32" filter={`url(#${filterId})`} />
          </g>
        </g>
      ))}
    </svg>
  );
};

export default CommunityArc;