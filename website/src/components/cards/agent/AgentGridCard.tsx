import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import type { PublicAgentProfile } from "../../../api/agent.api";
import { SafeImage } from "../../custom/SafeImage";

export default function AgentGridCard({ item }: { item: PublicAgentProfile }) {
  return (
    <Link to={`/agent/${item.slug}`} className="flex h-[25rem] w-[19.4375rem] flex-col overflow-hidden rounded-[20px] border border-[#EBEBEB] bg-white text-primary-brown transition hover:border-primary">
      <div className="h-[36%] bg-[#d9c4ad]">{item.cover_image_url && <SafeImage src={item.cover_image_url} alt={item.display_name || "Agent"} className="h-full w-full object-cover" />}</div>
      <div className="relative -mt-10 px-5"><div className="h-20 w-20 overflow-hidden rounded-full border-4 border-white bg-[#e8ded3]">{item.photo_url && <SafeImage src={item.photo_url} alt={item.display_name || "Agent"} className="h-full w-full object-cover" />}</div></div>
      <div className="flex flex-1 flex-col px-5 pt-3"><h3 className="font-semibold">{item.display_name || "Real Estate Agent"}</h3><p className="mt-1 text-sm text-primary-light-brown">{item.designation || item.agent_type?.label || "Real Estate Agent"}</p>{item.organization && <p className="mt-2 text-sm">{item.organization.name}</p>}<div className="mt-2 flex items-start gap-1 text-xs text-primary-light-brown"><MapPin size={14} className="mt-0.5 shrink-0" /><span>{item.service_areas?.slice(0, 2).join(", ") || "Australia"}</span></div><div className="mt-auto flex items-center justify-between border-t border-[#ede8e4] py-4 text-sm"><span>{item.assigned_property_count ?? 0} active properties</span><ArrowRight size={18} /></div></div>
    </Link>
  );
}
