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

const BuilderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [builder, setBuilder] = useState<PublicOrganization | null>(null);
  const [homes, setHomes] = useState<Property[]>([]);
  const [projects, setProjects] = useState<PublicBuilderProject[]>([]);
  const [propertyCount, setPropertyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getOrganization(id)
      .then((organizationResponse) =>
        Promise.all([
          getProperties({
            organization_slug: organizationResponse.data.slug || undefined,
            organization_id: organizationResponse.data.id,
            per_page: 12,
          }).catch(() => ({ data: [], meta: { pagination: { total: 0 } } })),
          getBuilderProjects(organizationResponse.data.id).catch(() => [] as PublicBuilderProject[]),
        ]).then(([propertyResponse, projectsResponse]) => ({
          organization: organizationResponse.data,
          propertyResponse,
          projectsResponse,
        })),
      )
      .then(({ organization, propertyResponse, projectsResponse }) => {
        if (!active) return;
        setBuilder(organization);
        setHomes(propertyResponse.data.map(propertyToCard));
        setProjects(projectsResponse);
        setPropertyCount(propertyResponse.meta?.pagination?.total ?? propertyResponse.data.length);
      })
      .catch((reason: HttpLikeError) => {
        if (active) {
          setError(
            reason?.response?.status === 404
              ? "This organisation was not found."
              : "Unable to load this organisation.",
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
  if (error || !builder) {
    return (
      <div className="min-h-screen px-[5%] pt-32 text-primary-brown">
        {error || "Organisation not found."}
      </div>
    );
  }

  const isAgent = builder.type?.module === "Agents";
  const isBuyerAgent =
    builder.type?.capability_profile === "buyers-agent" ||
    builder.type?.slug === "buyers-agent";

  return (
    <OrganizationDetailView
      key={builder.id}
      organization={builder}
      homes={homes}
      projects={projects}
      propertyCount={propertyCount}
      breadcrumbCategory={{
        label: isBuyerAgent ? "Buyer Agents" : isAgent ? "Agents" : "Builders",
        href: isBuyerAgent ? "/result?type=agents&tab=buyer" : isAgent ? "/result?type=agents" : "/result?type=builders",
      }}
      similarType="builder"
      leadSource="builder_profile"
      fallbackTypeLabel={isBuyerAgent ? "Buyer's Agent" : isAgent ? "Real Estate Agency" : "Builder"}
      sidebarVariant="organization"
      showHomes={!isBuyerAgent && homes.length > 0}
    />
  );
};

export default BuilderDetail;
