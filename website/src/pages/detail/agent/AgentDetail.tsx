import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getProperties } from "../../../api/property/property.api";
import { propertyToCard } from "../../../api/public.mappers";
import {
  getBuilderProjects,
  getOrganization,
  type PublicBuilderProject,
  type PublicOrganization,
} from "../../../api/seeker/organization.api";
import DetailSkeleton from "../../../components/skeletons/DetailSkeleton";
import type { Property } from "../../../types/property";
import { OrganizationDetailView } from "../shared";

type HttpLikeError = Error & { response?: { status?: number } };

export const AgentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [organization, setOrganization] = useState<PublicOrganization | null>(null);
  const [homes, setHomes] = useState<Property[]>([]);
  const [projects, setProjects] = useState<PublicBuilderProject[]>([]);
  const [propertyCount, setPropertyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getOrganization(id)
      .then((orgRes) =>
        Promise.all([
          getProperties({
            organization_slug: orgRes.data.slug || undefined,
            organization_id: orgRes.data.id,
            per_page: 12,
          }).catch(() => ({ data: [], meta: { pagination: { total: 0 } } })),
          getBuilderProjects(orgRes.data.id).catch(() => [] as PublicBuilderProject[]),
        ]).then(([propertyRes, projectRes]) => ({
          organization: orgRes.data,
          propertyRes,
          projectRes,
        })),
      )
      .then(({ organization: org, propertyRes, projectRes }) => {
        if (!active) return;
        setOrganization(org);
        setHomes(propertyRes.data.map(propertyToCard));
        setProjects(projectRes);
        setPropertyCount(propertyRes.meta?.pagination?.total ?? propertyRes.data.length);
      })
      .catch((reason: HttpLikeError) => {
        if (active) {
          setError(
            reason?.response?.status === 404
              ? "This agent was not found."
              : "Unable to load agent details. Please try again later.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <DetailSkeleton gallery={false} />;
  if (error || !organization) {
    return (
      <div className="min-h-screen px-[5%] pt-32 text-primary-brown">
        {error || "Agent not found."}
      </div>
    );
  }

  const isBuyerAgent =
    organization.type?.capability_profile === "buyers-agent" ||
    organization.type?.slug === "buyers-agent";

  return (
    <OrganizationDetailView
      key={organization.id}
      organization={organization}
      homes={homes}
      projects={projects}
      propertyCount={propertyCount}
      breadcrumbCategory={{
        label: isBuyerAgent ? "Buyer Agents" : "Agents",
        href: isBuyerAgent ? "/result?type=agents&tab=buyer" : "/result?type=agents",
      }}
      similarType="agent"
      leadSource="agent_profile"
      fallbackTypeLabel={isBuyerAgent ? "Buyer's Agent" : "Real Estate Agency"}
      sidebarVariant="agent-service"
      showHomes={!isBuyerAgent && homes.length > 0}
    />
  );
};

export default AgentDetail;
