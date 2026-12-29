import { useState } from "react";
import { Clock, Globe, MessageSquare, Navigation, Phone, Share } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Building03Icon,
  Calendar03Icon,
  Home03Icon,
  House01Icon,
  Location01Icon,
  SecurityCheckIcon,
  StarAward01Icon,
  ToolsIcon,
  UserLove01Icon,
} from "@hugeicons/core-free-icons";
import Breadcrumb from "../../../components/nav/Breadcrumb";
import FavoriteButton from "../../../components/custom/FavoriteButton";
import { SafeImage } from "../../../components/custom/SafeImage";
import MobileStickyAction from "../../../components/custom/MobileStickyAction";
import Reviews from "../../../components/reviews/Reviews";
import BuilderBackground from "../../../assets/lazy/largerspace.svg";
import BusinessPlaceholder from "../../../assets/lazy/smallerspacesvg.svg";
import { createInquiry } from "../../../api/seeker/inquiry.api";
import type { PublicBuilderProject, PublicOrganization } from "../../../api/seeker/organization.api";
import type { Property } from "../../../types/property";
import {
  BuilderAbout,
  BuilderHeader,
  type BuilderHeaderModel,
  type BuilderStatItem,
} from "../builder/components/BuilderMain";
import {
  BuilderHomes,
  BuilderProjects,
  BuilderServiceArea,
  BuilderServices,
  RecentProjects,
} from "../builder/components/BuilderPortfolio";
import { AgentServiceSidebar, OrganizationSidebar } from "./DetailSidebar";
import { BriksyQuickView, type QuickViewItem } from "../property/components/PropertyInfo";
import DetailShorts, { marketingReelsToItems } from "./DetailShorts";
import { EnquiryModal } from "./EnquiryModal";
import SimilarSection, { type SimilarType } from "./SimilarSection";

type HttpLikeError = Error & { response?: { status?: number; data?: { message?: string } } };

export interface OrganizationDetailViewProps {
  organization: PublicOrganization;
  homes?: Property[];
  projects?: PublicBuilderProject[];
  propertyCount?: number;
  breadcrumbCategory: { label: string; href: string };
  similarType: SimilarType;
  leadSource: string;
  fallbackTypeLabel: string;
  sidebarVariant?: "organization" | "agent-service";
  showHomes?: boolean;
  aboutStats?: BuilderStatItem[];
}

const quickViewIcon = (icon: typeof Home03Icon) => (
  <HugeiconsIcon icon={icon} size={24} className="text-primary-light-brown shrink-0" />
);

export function OrganizationDetailView({
  organization,
  homes = [],
  projects = [],
  propertyCount = 0,
  breadcrumbCategory,
  similarType,
  leadSource,
  fallbackTypeLabel,
  sidebarVariant = "organization",
  showHomes = homes.length > 0,
  aboutStats: customAboutStats,
}: OrganizationDetailViewProps) {
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [enquirySuccess, setEnquirySuccess] = useState<string | null>(null);

  const address = [organization.address, organization.state, organization.postcode]
    .filter(Boolean)
    .join(", ");
  const isOrgSidebar = sidebarVariant === "organization";
  const websiteHref = organization.website || null;
  const directionsHref = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;
  const tags = (organization.services ?? [])
    .slice(0, 5)
    .map((service) => service.name);
  const projectCount = projects.length || organization.builder_project_count || 0;
  const serviceAreaLabel = organization.service_areas?.length
    ? organization.service_areas.slice(0, 2).join(" & ")
    : [organization.state, organization.postcode].filter(Boolean).join(" ");

  const viewModel: BuilderHeaderModel = {
    id: organization.id,
    is_favourite: organization.is_favourite,
    isVerified: organization.is_verified,
    name: organization.name,
    type: organization.type?.name || fallbackTypeLabel,
    registration: organization.is_verified ? "Verified organisation" : "Organisation",
    address: address || null,
    rating: Number(organization.rating || 0),
    reviewsCount: organization.reviews_count ?? 0,
    licensedStaffSeats: organization.licensed_staff_seats,
    bannerImage: organization.banner_url || BuilderBackground,
    logo: organization.logo_url || BusinessPlaceholder,
  };

  const aboutData = {
    name: organization.name,
    description:
      organization.description?.trim() ||
      (tags.length ? `Services offered: ${tags.join(", ")}.` : "No description has been provided."),
  };

  const quickViewItems: QuickViewItem[] = [
    {
      icon: quickViewIcon(Home03Icon),
      title: organization.type?.name || fallbackTypeLabel,
      description: organization.is_verified ? "Verified organisation on Briksy" : "Registered organisation",
    },
    ...(organization.services?.length
      ? [{
          icon: quickViewIcon(ToolsIcon),
          title: `${organization.services.length} ${organization.services.length === 1 ? "Service" : "Services"}`,
          description: organization.services.slice(0, 2).map((s) => s.name).join(", "),
        }]
      : []),
    ...(propertyCount > 0 || projectCount > 0
      ? [{
          icon: quickViewIcon(Building03Icon),
          title:
            propertyCount > 0
              ? `${propertyCount} Published ${propertyCount === 1 ? "Listing" : "Listings"}`
              : `${projectCount} Active ${projectCount === 1 ? "Project" : "Projects"}`,
          description:
            propertyCount > 0 && projectCount > 0
              ? `${projectCount} builder ${projectCount === 1 ? "project" : "projects"} showcased`
              : `Listings by ${organization.name}`,
        }]
      : []),
    ...(organization.service_areas?.length || address
      ? [{
          icon: quickViewIcon(Location01Icon),
          title: organization.service_areas?.length
            ? `${organization.service_areas.length} Service ${organization.service_areas.length === 1 ? "Area" : "Areas"}`
            : "Location",
          description: organization.service_areas?.length
            ? organization.service_areas.slice(0, 3).join(", ")
            : [organization.state, organization.postcode].filter(Boolean).join(" ") || address,
        }]
      : []),
    ...(Number(organization.rating) > 0
      ? [{
          icon: quickViewIcon(StarAward01Icon),
          title: `${Number(organization.rating).toFixed(1)} Rating`,
          description: organization.reviews_count
            ? `Based on ${organization.reviews_count} ${organization.reviews_count === 1 ? "review" : "reviews"}`
            : "Customer rating on Briksy",
        }]
      : []),
  ].slice(0, 4);

  const aboutStats: BuilderStatItem[] = [
    ...(organization.established_year
      ? [{
          icon: Calendar03Icon,
          value: `${Math.max(1, new Date().getFullYear() - organization.established_year)}+`,
          label: "Years Experience",
        }]
      : []),
    ...(propertyCount > 0
      ? [{
          icon: House01Icon,
          value: `${propertyCount}`,
          label: `Published ${propertyCount === 1 ? "Listing" : "Listings"}`,
        }]
      : []),
    ...(projectCount > 0
      ? [{
          icon: Building03Icon,
          value: `${projectCount}`,
          label: `Builder ${projectCount === 1 ? "Project" : "Projects"}`,
        }]
      : []),
    ...(Number(organization.rating) > 0
      ? [{
          icon: UserLove01Icon,
          value: Number(organization.rating).toFixed(1),
          label: organization.reviews_count
            ? `Rating (${organization.reviews_count} ${organization.reviews_count === 1 ? "review" : "reviews"})`
            : "Average Rating",
          href: organization.google_reviews_url || organization.builder_profile?.google_reviews_url || undefined,
        }]
      : []),
    ...(serviceAreaLabel
      ? [{
          icon: Location01Icon,
          value: serviceAreaLabel,
          label: "Service Area",
        }]
      : []),
    ...(organization.services?.length
      ? [{
          icon: ToolsIcon,
          value: `${organization.services.length}`,
          label: `Specialised ${organization.services.length === 1 ? "Service" : "Services"}`,
        }]
      : []),
    ...(organization.is_verified
      ? [{
          icon: SecurityCheckIcon,
          value: "Verified",
          label: "by Briksy",
        }]
      : []),
  ].slice(0, 4);

  const resolvedAboutStats = customAboutStats ?? aboutStats;

  const rawServiceAreas = Array.isArray(organization.service_areas)
    ? organization.service_areas
    : typeof organization.service_areas === "string"
      ? (organization.service_areas as string).split(",")
      : [];
  const serviceSuburbs = Array.from(
    new Set([
      ...rawServiceAreas.flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean),
      ...(organization.services ?? [])
        .flatMap((s) => (s.service_area ? s.service_area.split(",") : []))
        .map((s) => s.trim())
        .filter(Boolean),
    ]),
  );
  const serviceAreaGeometry =
    organization.service_area_geometry ||
    organization.services?.find((s) => s.service_area_geometry)?.service_area_geometry ||
    null;
  const primaryServiceAreaText =
    organization.services?.find((s) => s.service_area)?.service_area || null;
  const hasServiceArea = Boolean(
    serviceSuburbs.length ||
      serviceAreaGeometry ||
      primaryServiceAreaText ||
      address ||
      (organization.latitude != null &&
        organization.longitude != null &&
        Number.isFinite(Number(organization.latitude)) &&
        Number.isFinite(Number(organization.longitude)) &&
        !(Number(organization.latitude) === 0 && Number(organization.longitude) === 0)),
  );

  const shortItems = marketingReelsToItems([
    ...(organization.shorts ?? []),
    ...(organization.reel_urls ?? []).map((url, index) => ({ id: `reel-url-${index}`, url })),
  ]);

  const reviewsList = organization.reviews ?? [];
  const reviewsCount = organization.reviews_count ?? reviewsList.length;
  const reviewsData = {
    overall: Number(organization.rating || 0),
    count: reviewsCount,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    list: reviewsList,
  };

  const openEnquiry = () => {
    setEnquiryError(null);
    setEnquirySuccess(null);
    setIsEnquiryOpen(true);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: organization.name, url: window.location.href });
      } catch {
        // user cancelled share
      }
    } else {
      await navigator.clipboard?.writeText(window.location.href);
    }
  };

  const quickActionClass =
    "flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-sand bg-white py-3 text-[12px] font-medium text-primary-brown hover:bg-white-50 transition cursor-pointer";

  return (
    <div className="min-h-screen md:mt-20 mt-0 font-helvetica bg-cream flex flex-col md:pb-0">
      <main className="flex-1 w-full max-w-[1920px] mx-auto px-4 sm:px-8 lg:px-20 pb-6 md:py-6">
        <div className="hidden md:flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              breadcrumbCategory,
              { label: organization.name },
            ]}
          />
          <div className="hidden md:flex items-center gap-4 text-primary-brown text-[0.875rem] font-medium self-end sm:self-auto mb-6 sm:mb-0">
            <button
              type="button"
              onClick={handleShare}
              className="flex items-center gap-2 hover:opacity-70 transition cursor-pointer"
            >
              <Share size={18} /> Share
            </button>
            <FavoriteButton
              variant="inline"
              showText
              iconSize={18}
              targetId={organization.id}
              targetType="organization"
              className="hover:opacity-70 transition text-primary-brown"
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-12 lg:items-start relative">
          <div className="contents lg:flex lg:flex-col lg:gap-8 lg:col-start-1 min-w-0 w-full">
            <div className="order-1 lg:order-none flex flex-col gap-4">
              <BuilderHeader builder={viewModel} />

              {!isOrgSidebar && (
                <div className="flex items-center gap-1.5 text-[12.5px] lg:hidden">
                  <span
                    className={`h-2 w-2 rounded-full ${new Date().getDay() === 0 ? "bg-ash" : "bg-success"}`}
                  />
                  <span
                    className={`font-medium ${new Date().getDay() === 0 ? "text-primary-light-brown" : "text-success"}`}
                  >
                    {new Date().getDay() === 0 ? "Closed today" : "Open now"}
                  </span>
                  {new Date().getDay() !== 0 && (
                    <span className="text-primary-light-brown">· Closes 7:00pm</span>
                  )}
                </div>
              )}

              <div className="grid grid-cols-[repeat(auto-fit,minmax(0,1fr))] gap-2 lg:hidden">
                <button
                  type="button"
                  onClick={() =>
                    organization.contact?.phone
                      ? (window.location.href = `tel:${organization.contact.phone}`)
                      : openEnquiry()
                  }
                  className={quickActionClass}
                >
                  <Phone size={18} />
                  <span>Call</span>
                </button>
                <button type="button" onClick={openEnquiry} className={quickActionClass}>
                  <MessageSquare size={18} />
                  <span>Enquire</span>
                </button>
                {isOrgSidebar ? (
                  websiteHref && (
                    <a
                      href={websiteHref}
                      target="_blank"
                      rel="noreferrer"
                      className={quickActionClass}
                    >
                      <Globe size={18} />
                      <span>Website</span>
                    </a>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById("opening-hours")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className={quickActionClass}
                  >
                    <Clock size={18} />
                    <span>Hours</span>
                  </button>
                )}
                {directionsHref && (
                  <a
                    href={directionsHref}
                    target="_blank"
                    rel="noreferrer"
                    className={quickActionClass}
                  >
                    <Navigation size={18} />
                    <span>Directions</span>
                  </a>
                )}
              </div>

              {resolvedAboutStats.length > 0 && (
                <div className="grid grid-cols-3 divide-x divide-sand rounded-2xl border border-sand bg-white py-3 lg:hidden">
                  {resolvedAboutStats.slice(0, 3).map((stat, idx) => (
                    <div
                      key={`${stat.label}-${idx}`}
                      className="flex flex-col items-center justify-center px-2 text-center min-w-0"
                    >
                      {stat.href ? <a href={stat.href} target="_blank" rel="noreferrer" className="text-[15px] font-semibold text-primary-brown underline underline-offset-2 truncate max-w-full">{stat.value}</a> : <strong className="text-[15px] font-semibold text-primary-brown truncate max-w-full">{stat.value}</strong>}
                      {stat.href ? <a href={stat.href} target="_blank" rel="noreferrer" className="text-[11px] text-primary-light-brown underline underline-offset-2 truncate max-w-full">{stat.label}</a> : <span className="text-[11px] text-primary-light-brown truncate max-w-full">{stat.label}</span>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div id="overview" className="order-3 lg:order-none">
              <BriksyQuickView items={quickViewItems} />
            </div>
            <div id="about" className="order-4 lg:order-none">
              <BuilderAbout about={aboutData} stats={resolvedAboutStats} />
            </div>
            {(organization.agents?.length ?? 0) > 0 && (
              <div id="agents" className="order-5 lg:order-none rounded-2xl border border-sand bg-white p-5 sm:p-7">
                <div className="mb-5 flex items-center justify-between gap-4"><div><h2 className="text-xl font-semibold text-primary-brown">Meet Our Agents</h2><p className="mt-1 text-sm text-primary-light-brown">Professional agents from {organization.name}.</p></div><a className="text-sm font-semibold text-primary-brown underline" href="/result?type=agents&tab=real-estate">View all agents</a></div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {organization.agents?.map((agent) => <a key={agent.id} href={`/agent/${agent.slug}`} className="flex gap-4 rounded-xl border border-sand p-3 transition hover:border-primary-brown"><div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-avatar-bg"><SafeImage size="small" src={agent.photo_url} alt={agent.display_name || "Agent"} className="h-full w-full object-cover" /></div><div className="min-w-0"><h3 className="truncate font-semibold text-primary-brown">{agent.display_name || "Real Estate Agent"}</h3><p className="text-sm text-primary-light-brown">{agent.designation || "Real Estate Agent"}</p>{agent.service_areas?.length ? <p className="mt-1 truncate text-xs text-primary-light-brown">{agent.service_areas.slice(0, 2).join(", ")}</p> : null}</div></a>)}
                </div>
              </div>
            )}
            {(organization.services?.length ?? 0) > 0 && (
              <div id="services" className="order-5 lg:order-none">
                <BuilderServices services={organization.services} />
              </div>
            )}
            <div className="order-6 lg:order-none">
              <RecentProjects services={organization.services} />
            </div>
            {showHomes && homes.length > 0 && (
              <div id="homes" className="order-7 lg:order-none">
                <BuilderHomes
                  homes={homes}
                  organizationName={organization.name}
                  propertiesHref={`/result?type=property&organization_slug=${encodeURIComponent(organization.slug || "")}`}
                  description={`${propertyCount} published propert${propertyCount === 1 ? "y" : "ies"} for ${organization.name}.`}
                />
              </div>
            )}
            {shortItems.length > 0 && (
              <div id="shorts" className="order-8 lg:order-none">
                <DetailShorts reels={shortItems} />
              </div>
            )}
            <div id="reviews" className="order-9 lg:order-none">
              <Reviews name={organization.name} data={reviewsData} organizationId={organization.id} />
            </div>
            {hasServiceArea && (
              <div id="service-area" className="order-11 lg:order-none">
                <BuilderServiceArea
                  suburbs={serviceSuburbs}
                  geometry={serviceAreaGeometry}
                  serviceArea={primaryServiceAreaText}
                  lat={organization.latitude}
                  lng={organization.longitude}
                  address={address || null}
                />
              </div>
            )}
            {projects.length > 0 && (
              <div id="projects" className="order-12 lg:order-none overflow-hidden">
                <BuilderProjects
                  projects={projects}
                  builderName={organization.name}
                  builderLogo={organization.logo_url || BusinessPlaceholder}
                />
              </div>
            )}
          </div>

          <div className="w-full hidden lg:flex lg:w-[360px] shrink-0 lg:sticky lg:top-28">
            {sidebarVariant === "agent-service" ? (
              <AgentServiceSidebar
                name={organization.name}
                profession={organization.type?.name || fallbackTypeLabel}
                avatar={organization.logo_url || BusinessPlaceholder}
                rating={Number(organization.rating || 0)}
                reviewsCount={reviewsCount}
                phone={organization.contact?.phone || null}
                openingHours={organization.opening_hours}
                isVerified={organization.is_verified}
                onEnquiry={openEnquiry}
              />
            ) : (
              <OrganizationSidebar
                name={organization.name}
                address={address || null}
                contactPhone={organization.contact?.phone || null}
                website={organization.website || null}
                openingHours={organization.opening_hours}
                onEnquiry={openEnquiry}
              />
            )}
          </div>
        </div>

        <SimilarSection type={similarType} currentId={organization.id} />
      </main>

      <div className="sticky bottom-0 z-20">
        <MobileStickyAction
          callPhone={organization.contact?.phone ?? null}
          actionLabel={isOrgSidebar ? "Request a free consultation" : "Send an enquiry"}
          actionIcon={isOrgSidebar ? "calendar" : "message"}
          onEnquiry={openEnquiry}
        />
      </div>

      <EnquiryModal
        open={isEnquiryOpen}
        companyName={organization.name}
        initialSubject={`${organization.name} enquiry`}
        submitting={enquirySubmitting}
        error={enquiryError}
        success={enquirySuccess}
        onClose={() => setIsEnquiryOpen(false)}
        onSubmit={async (values) => {
          setEnquirySubmitting(true);
          setEnquiryError(null);
          try {
            const result = await createInquiry({
              organization_id: organization.id,
              lead_source: leadSource,
              subject: values.subject,
              interested_in: ["property_information"],
              message: values.message,
              is_urgent: values.is_urgent,
              seeker_name: values.seeker_name,
              seeker_email: values.seeker_email,
              seeker_phone: values.seeker_phone || null,
            });
            setEnquirySuccess(
              result.data?.email_delivery?.status !== "sent"
                ? `${result.message} Our team can still view it.`
                : "Your enquiry has been sent successfully.",
            );
          } catch (reason: unknown) {
            setEnquiryError(
              (reason as HttpLikeError)?.response?.data?.message ||
                "Unable to send enquiry. Please try again.",
            );
          } finally {
            setEnquirySubmitting(false);
          }
        }}
      />
    </div>
  );
}
