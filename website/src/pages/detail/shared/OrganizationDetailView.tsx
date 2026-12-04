import { useState } from "react";
import { Share } from "lucide-react";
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
import MobileStickyAction from "../../../components/custom/MobileStickyAction";
import Reviews from "../../../components/reviews/Reviews";
import BuilderBackground from "../../../assets/place holder/builderbg.svg";
import BusinessPlaceholder from "../../../assets/place holder/bussinessholder.svg";
import { createInquiry } from "../../../api/seeker/inquiry.api";
import type { PublicBuilderProject, PublicOrganization } from "../../../api/seeker/organization.api";
import type { Property } from "../../../types/property";
import {
  BuilderAbout,
  BuilderHeader,
  BuilderTabs,
  type BuilderHeaderModel,
  type BuilderStatItem,
  type BuilderTabItem,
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

  const tabs: BuilderTabItem[] = [
    { id: "overview", label: "Overview" },
    { id: "about", label: "About" },
    ...((organization.services?.length ?? 0) > 0 ? [{ id: "services", label: "Services" }] : []),
    ...(hasServiceArea ? [{ id: "service-area", label: "Service Area" }] : []),
    ...(showHomes && homes.length > 0 ? [{ id: "homes", label: "Homes" }] : []),
    ...(shortItems.length > 0 ? [{ id: "shorts", label: "Shorts" }] : []),
    { id: "reviews", label: "Reviews" },
    ...(projects.length > 0 ? [{ id: "projects", label: "Projects" }] : []),
  ];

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

  return (
    <div className="min-h-screen md:mt-20 mt-0 font-helvetica bg-[#F8F4EE] flex flex-col md:pb-0">
      <main className="flex-1 w-full max-w-[1920px] mx-auto sm:px-8 lg:px-20 pb-6 md:py-6">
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

        <div className="flex flex-col lg:flex-row gap-12 items-start relative">
          <div className="flex-1 min-w-0 flex flex-col gap-6 md:gap-8 w-full">
            <BuilderHeader builder={viewModel} />
            <div className="flex flex-col px-4 md:px-0 gap-8 md:gap-10">
              {/* <BuilderTabs tabs={tabs} /> */}
              <div id="overview">
                <BriksyQuickView items={quickViewItems} />
              </div>
              <div id="about">
                <BuilderAbout about={aboutData} stats={resolvedAboutStats} />
              </div>
              {(organization.services?.length ?? 0) > 0 && (
                <div id="services">
                  <BuilderServices services={organization.services} />
                </div>
              )}
              <RecentProjects services={organization.services} />
              {hasServiceArea && (
                <div id="service-area">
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
              {showHomes && homes.length > 0 && (
                <div id="homes">
                  <BuilderHomes
                    homes={homes}
                    propertiesHref={`/result?type=property&organization_slug=${encodeURIComponent(organization.slug || "")}`}
                    description={`${propertyCount} published propert${propertyCount === 1 ? "y" : "ies"} for ${organization.name}.`}
                  />
                </div>
              )}
              {shortItems.length > 0 && (
                <div id="shorts">
                  <DetailShorts reels={shortItems} />
                </div>
              )}
              <div id="reviews">
                <Reviews name={organization.name} data={reviewsData} />
              </div>
              {projects.length > 0 && (
                <div id="projects" className="overflow-hidden">
                  <BuilderProjects
                    projects={projects}
                    builderName={organization.name}
                    builderLogo={organization.logo_url || BusinessPlaceholder}
                  />
                </div>
              )}
            </div>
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
                isVerified={organization.is_verified}
                onEnquiry={openEnquiry}
              />
            ) : (
              <OrganizationSidebar
                name={organization.name}
                address={address || null}
                contactPhone={organization.contact?.phone || null}
                website={organization.website || null}
                onEnquiry={openEnquiry}
              />
            )}
          </div>
        </div>

        <SimilarSection type={similarType} currentId={organization.id} className="px-4 sm:px-0" />
      </main>

      <div className="sticky bottom-0 z-20">
        <MobileStickyAction price="Contact" onEnquiry={openEnquiry} />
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
