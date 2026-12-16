import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Location01Icon, SecurityCheckIcon, ToolsIcon } from "@hugeicons/core-free-icons";
import { getProperties } from "../../../api/property/property.api";
import { propertyToCard } from "../../../api/public.mappers";
import {
  getBuilderProjects,
  getOrganization,
  type PublicBuilderProject,
  type PublicOrganization,
} from "../../../api/seeker/organization.api";
import { getService, type PublicService } from "../../../api/service/service.api";
import DetailSkeleton from "../../../components/skeletons/DetailSkeleton";
import type { Property } from "../../../types/property";
import type { BuilderStatItem } from "../builder/components/BuilderMain";
import { OrganizationDetailView } from "../shared";

type HttpLikeError = Error & { response?: { status?: number } };

function serviceToOrganization(svc: PublicService): PublicOrganization {
  const provider = svc.organization;
  return {
    id: provider?.id || svc.id,
    name: provider?.name || svc.name,
    slug: provider?.slug ?? svc.slug ?? null,
    logo_url: provider?.logo_url ?? svc.images[0]?.url ?? null,
    banner_url: provider?.banner_url ?? null,
    rating: 0,
    reviews_count: 0,
    is_verified: Boolean(provider?.is_verified),
    contact: {
      email: provider?.contact_email ?? null,
      phone: provider?.contact_phone ?? null,
    },
    type: {
      name: svc.category || "Trades & Professional Services",
      slug: "trades-professionals",
    },
    address: provider?.address ?? null,
    state: provider?.state ?? null,
    postcode: provider?.postcode ?? null,
    description: svc.description ?? null,
    service_areas: svc.service_area ? [svc.service_area] : [],
    service_area_geometry: svc.service_area_geometry ?? null,
    shorts: svc.shorts ?? [],
    services: [{ ...svc, slug: svc.slug ?? svc.id }],
  };
}

const ServiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [organization, setOrganization] = useState<PublicOrganization | null>(null);
  const [service, setService] = useState<PublicService | null>(null);
  const [homes, setHomes] = useState<Property[]>([]);
  const [projects, setProjects] = useState<PublicBuilderProject[]>([]);
  const [propertyCount, setPropertyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    const load = async () => {
      let org: PublicOrganization | null = null;
      let loadedService: PublicService | null = null;

      try {
        org = (await getOrganization(id)).data;
      } catch (reason: unknown) {
        if ((reason as HttpLikeError)?.response?.status !== 404) throw reason;
        loadedService = (await getService(id)).data;
        if (!active) return;
        setService(loadedService);
        if (loadedService.organization?.id) {
          org = (await getOrganization(loadedService.organization.id)).data;
        }
      }

      if (!active) return;

      // A service detail can resolve through its parent organization first.
      // Fetch the service payload as well so media uploaded from the admin
      // panel is always available to the dedicated service gallery.
      if (org && !loadedService) {
        try {
          loadedService = (await getService(id)).data;
          if (!active) return;
          setService(loadedService);
        } catch (reason: unknown) {
          if ((reason as HttpLikeError)?.response?.status !== 404) throw reason;
        }
      }

      if (org) {
        const [propertyRes, projectRes] = await Promise.all([
          getProperties({
            organization_slug: org.slug || undefined,
            organization_id: org.id,
            per_page: 12,
          }).catch(() => ({ data: [], meta: { pagination: { total: 0 } } })),
          (org.type?.capability_profile === "builder" || org.type?.slug === "builder")
            ? getBuilderProjects(org.id).catch(() => [] as PublicBuilderProject[])
            : Promise.resolve([] as PublicBuilderProject[]),
        ]);

        if (!active) return;
        // Keep the service returned by the service endpoint in the organization
        // view so admin-managed service-area geometry is not lost when the
        // surrounding organization is loaded as well.
        const organizationService = loadedService
          ? org.services?.find((item) => item.id === loadedService?.id)
          : undefined;
        const mergedServices = loadedService && !organizationService
          ? [{ ...loadedService, slug: loadedService.slug ?? loadedService.id }, ...(org.services ?? [])]
          : org.services?.map((item) => item.id === loadedService?.id ? { ...item, ...loadedService } : item);

        setOrganization({ ...org, services: mergedServices as PublicOrganization["services"] });
        setHomes(propertyRes.data.map(propertyToCard));
        setProjects(projectRes);
        setPropertyCount(propertyRes.meta?.pagination?.total ?? propertyRes.data.length);
      } else if (loadedService) {
        setOrganization(serviceToOrganization(loadedService));
      }
    };

    load()
      .catch((reason: unknown) => {
        if (active) {
          setError(
            (reason as HttpLikeError)?.response?.status === 404
              ? "This professional or service was not found."
              : "Unable to load this professional or service.",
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
      <div className="min-h-screen px-[3%] pt-32 text-primary-brown">
        {error || "Professional or service not found."}
      </div>
    );
  }

  const address = [organization.address, organization.state, organization.postcode]
    .filter(Boolean)
    .join(", ");
  const serviceAreasText = Array.isArray(organization.service_areas)
    ? organization.service_areas.join(", ")
    : organization.service_areas || "";
  const serviceArea =
    service?.service_area ||
    organization.services?.find((s) => s.service_area)?.service_area ||
    serviceAreasText ||
    address;

  const qualificationsStats: BuilderStatItem[] = [
    {
      icon: ToolsIcon,
      value: "Business type",
      label: organization.type?.name || "Trades & Professional Services",
    },
    {
      icon: SecurityCheckIcon,
      value: "Briksy verification",
      label: organization.is_verified ? "Verified business on Briksy" : "Verification pending",
    },
    {
      icon: Location01Icon,
      value: "Service area",
      label: serviceArea || "Contact this business for service locations",
    },
  ];

  return (
    <OrganizationDetailView
      key={organization.id}
      organization={organization}
      homes={homes}
      projects={projects}
      propertyCount={propertyCount}
      breadcrumbCategory={{ label: "Traders", href: "/result?type=traders" }}
      similarType="trader"
      leadSource="service_profile"
      fallbackTypeLabel="Trades & Professional Services"
      sidebarVariant="agent-service"
      showHomes={homes.length > 0}
      aboutStats={qualificationsStats}
    />
  );
};

export default ServiceDetail;
