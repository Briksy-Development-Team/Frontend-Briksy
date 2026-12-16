import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getAgentProfile, trackAgentAnalytics, type PublicAgentProfile } from "../../../api/agent.api";
import { createInquiry } from "../../../api/seeker/inquiry.api";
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
import { EnquiryModal, OrganizationDetailView } from "../shared";
import type { EnquiryValues } from "../shared/EnquiryModal";

type HttpLikeError = Error & { response?: { status?: number } };

export const AgentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [agentProfile, setAgentProfile] = useState<PublicAgentProfile | null>(null);
  const [organization, setOrganization] = useState<PublicOrganization | null>(null);
  const [homes, setHomes] = useState<Property[]>([]);
  const [projects, setProjects] = useState<PublicBuilderProject[]>([]);
  const [propertyCount, setPropertyCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [enquirySuccess, setEnquirySuccess] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;

    getAgentProfile(id)
      .then((profile) => {
        const organizationRequest = profile.organization?.id
          ? getOrganization(profile.organization.id).then((response) => response.data).catch(() => null)
          : Promise.resolve(null);
        return Promise.all([
          organizationRequest,
          getProperties({ agent_profile_id: profile.id, per_page: 12 }).catch(() => ({ data: [], meta: { pagination: { total: 0 } } })),
        ]).then(([org, propertyRes]) => {
          if (!active) return;
          const specialisations = profile.specialisations ?? [];
          const normalizedOrganization: PublicOrganization = {
            ...(org ?? {}),
            id: org?.id ?? profile.organization?.id ?? profile.id,
            name: profile.display_name || org?.name || "Real Estate Agent",
            slug: org?.slug ?? profile.slug,
            logo_url: profile.photo_url || org?.logo_url || null,
            banner_url: profile.cover_image_url || org?.banner_url || null,
            description: profile.biography || profile.short_introduction || org?.description || null,
            rating: org?.rating ?? 0,
            reviews_count: org?.reviews_count ?? 0,
            is_verified: org?.is_verified ?? false,
            type: org?.type ?? {
              name: profile.agent_type?.label || profile.designation || "Real Estate Agents",
              label: profile.agent_type?.label || "Real Estate Agents",
              slug: profile.agent_type?.slug || "real-estate-agent",
              module: "Agents",
            },
            services: specialisations.length
              ? specialisations.map((name, index) => ({ id: `agent-specialisation-${index}`, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), description: profile.short_introduction || null }))
              : org?.services,
            service_areas: profile.service_areas?.length ? profile.service_areas : org?.service_areas,
            contact: {
              email: profile.professional_email || org?.contact?.email || null,
              phone: profile.professional_phone || org?.contact?.phone || null,
            },
            google_reviews_url: profile.google_reviews_url || org?.google_reviews_url || null,
          };
          setAgentProfile(profile);
          setOrganization(normalizedOrganization);
          setHomes(propertyRes.data.map(propertyToCard));
          setPropertyCount(propertyRes.meta?.pagination?.total ?? propertyRes.data.length);
          setLoading(false);
          void trackAgentAnalytics(profile.id, "profile_view").catch(() => undefined);
        });
      })
      .catch(() => getOrganization(id)
      .then((orgRes) =>
        Promise.all([
          getProperties({
            organization_slug: orgRes.data.slug || undefined,
            organization_id: orgRes.data.id,
            per_page: 12,
          }).catch(() => ({ data: [], meta: { pagination: { total: 0 } } })),
          (orgRes.data.type?.capability_profile === "builder" || orgRes.data.type?.slug === "builder")
            ? getBuilderProjects(orgRes.data.id).catch(() => [] as PublicBuilderProject[])
            : Promise.resolve([] as PublicBuilderProject[]),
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
      }))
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
  if (agentProfile && !organization) {
    const experienceText = agentProfile.experience_years == null && agentProfile.experience_months == null
      ? null
      : agentProfile.experience_years === 0
      ? (agentProfile.experience_months ? `${agentProfile.experience_months} month${agentProfile.experience_months === 1 ? "" : "s"} of experience` : "Less than 1 month of experience")
        : `${agentProfile.experience_years} year${agentProfile.experience_years === 1 ? "" : "s"}${agentProfile.experience_months ? ` and ${agentProfile.experience_months} month${agentProfile.experience_months === 1 ? "" : "s"}` : ""} of experience`;
    const submitEnquiry = async (values: EnquiryValues) => {
      if (!agentProfile.organization?.id) {
        setEnquiryError("This agent is not currently attached to an organisation.");
        return;
      }
      setEnquirySubmitting(true);
      setEnquiryError(null);
      setEnquirySuccess(null);
      void trackAgentAnalytics(agentProfile.id, "contact_click", { channel: "enquiry" }).catch(() => undefined);
      try {
        const result = await createInquiry({
          organization_id: agentProfile.organization.id,
          agent_profile_id: agentProfile.id,
          lead_source: "agent_profile",
          subject: values.subject,
          interested_in: values.interested_in,
          message: values.message,
          is_urgent: values.is_urgent,
          seeker_name: values.seeker_name,
          seeker_email: values.seeker_email,
          seeker_phone: values.seeker_phone || null,
        });
        setEnquirySuccess(result.data?.email_delivery?.status !== "sent" ? `${result.message} Our team can still view it.` : "Your enquiry has been sent successfully.");
      } catch {
        setEnquiryError("Unable to send enquiry. Please try again.");
      } finally {
        setEnquirySubmitting(false);
      }
    };
    return (
      <div className="min-h-screen bg-[#f8f4ee] px-[5%] pb-20 pt-32 text-primary-brown">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="h-48 bg-[#d9c4ad]" style={agentProfile.cover_image_url ? { backgroundImage: `url(${agentProfile.cover_image_url})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined} />
          <div className="px-6 pb-10 md:px-12">
            <div className="-mt-16 flex flex-wrap items-end gap-5">
              {agentProfile.photo_url ? <img src={agentProfile.photo_url} alt={agentProfile.display_name || "Agent"} className="h-32 w-32 rounded-full border-4 border-white object-cover" /> : <div className="h-32 w-32 rounded-full border-4 border-white bg-[#e8ded3]" />}
              <div className="pb-2"><h1 className="text-3xl font-semibold">{agentProfile.display_name}</h1><p className="text-primary-light-brown">{agentProfile.designation || agentProfile.agent_type?.label || "Real Estate Agent"}</p></div>
            </div>
            {agentProfile.organization && <p className="mt-5 text-lg">{agentProfile.organization.name}</p>}
            {agentProfile.tagline && <p className="mt-3 text-xl">{agentProfile.tagline}</p>}
            {agentProfile.short_introduction && <p className="mt-5 text-primary-light-brown">{agentProfile.short_introduction}</p>}
            {agentProfile.biography && <section className="mt-10"><h2 className="text-xl font-semibold">About the agent</h2><p className="mt-3 whitespace-pre-line text-primary-light-brown">{agentProfile.biography}</p></section>}
            <div className="mt-8 flex flex-wrap gap-2">{(agentProfile.specialisations || []).map((value) => <span key={value} className="rounded-full bg-[#ede8e4] px-3 py-1 text-sm">{value}</span>)}</div>
            <div className="mt-8 grid gap-4 text-sm md:grid-cols-3"><div><span className="font-semibold">Service areas</span><p className="mt-1 text-primary-light-brown">{agentProfile.service_areas?.join(", ") || "—"}</p></div><div><span className="font-semibold">Languages</span><p className="mt-1 text-primary-light-brown">{agentProfile.languages?.join(", ") || "—"}</p></div>{experienceText && <div><span className="font-semibold">Experience</span><p className="mt-1 text-primary-light-brown">{experienceText}</p></div>}</div>
            <div className="mt-10 flex flex-wrap gap-3">{agentProfile.professional_email && <button type="button" className="rounded-full bg-primary-brown px-5 py-3 text-white" onClick={() => { setEnquiryError(null); setEnquirySuccess(null); setIsEnquiryOpen(true); void trackAgentAnalytics(agentProfile.id, "contact_click", { channel: "email" }).catch(() => undefined); }}>Contact Agent</button>}{agentProfile.professional_phone && <a className="rounded-full border border-primary-brown px-5 py-3" href={`tel:${agentProfile.professional_phone}`} onClick={() => { void trackAgentAnalytics(agentProfile.id, "contact_click", { channel: "phone" }).catch(() => undefined); }}>Call Agent</a>}{agentProfile.organization?.slug && <a className="rounded-full border border-primary-brown px-5 py-3" href={`/builder/${agentProfile.organization.slug}`}>View Agency</a>}</div>
          </div>
        </div>
        <EnquiryModal open={isEnquiryOpen} companyName={agentProfile.organization?.name || undefined} initialSubject={`Enquiry for ${agentProfile.display_name || "agent"}`} submitting={enquirySubmitting} error={enquiryError} success={enquirySuccess} onClose={() => setIsEnquiryOpen(false)} onSubmit={submitEnquiry} />
      </div>
    );
  }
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
