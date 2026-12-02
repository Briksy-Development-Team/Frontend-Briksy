import {
  BuilderHeader,
  BuilderTabs,
  BuilderAbout,
  type BuilderHeaderModel,
  type BuilderStatItem,
  type BuilderTabItem,
} from "./components/BuilderMain";
import { BriksyQuickView, type QuickViewItem } from "../property/components/PropertyInfo";
import { BuilderServices, BuilderServiceArea, BuilderHomes, BuilderProjects } from "./components/BuilderPortfolio";
import { BuilderSidebar } from "./components/BuilderSidebar";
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
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Breadcrumb from "../../../components/nav/Breadcrumb";
import FavoriteButton from "../../../components/custom/FavoriteButton";
import {
  getOrganization,
  getBuilderProjects,
  type PublicBuilderProject,
  type PublicOrganization,
} from "../../../api/seeker/organization.api";
import { getProperties } from "../../../api/property/property.api";
import { propertyToCard } from "../../../api/public.mappers";
import BuilderBackground from "../../../assets/place holder/builderbg.svg";
import BusinessPlaceholder from "../../../assets/place holder/bussinessholder.svg";
import { createInquiry } from "../../../api/seeker/inquiry.api";
import { EnquiryModal } from "../shared/EnquiryModal";
import { DetailShorts, marketingReelsToItems, SimilarSection } from "../shared";
import DetailSkeleton from "../../../components/skeletons/DetailSkeleton";
import MobileStickyAction from "../../../components/custom/MobileStickyAction";
import Reviews from "../../../components/reviews/Reviews";
import type { Property } from "../../../types/property";

type HttpLikeError = Error & { response?: { status?: number; data?: { message?: string } } };

const BuilderDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [builder, setBuilder] = useState<PublicOrganization | null>(null);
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
    const loadBuilder = getOrganization(id);

    loadBuilder
      .then((organizationResponse) =>
        Promise.all([
          getProperties({
            organization_slug: organizationResponse.data.slug || undefined,
            organization_id: organizationResponse.data.id,
            per_page: 12,
          }),
          getBuilderProjects(organizationResponse.data.id),
        ]).then(([propertyResponse, projectsResponse]) => ({
          organizationResponse,
          propertyResponse,
          projectsResponse,
        })),
      )
      .then(({ organizationResponse, propertyResponse, projectsResponse }) => {
        if (!active) return;
        setBuilder(organizationResponse.data);
        setHomes(propertyResponse.data.map(propertyToCard));
        setProjects(projectsResponse);
        setPropertyCount(
          propertyResponse.meta?.pagination?.total ??
          propertyResponse.data.length,
        );
      })
      .catch((reason: HttpLikeError) => {
        if (active)
          setError(
            reason?.response?.status === 404
              ? "This organisation was not found."
              : "Unable to load this organisation.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading)
    return <DetailSkeleton gallery={false} />;
  if (error || !builder)
    return (
      <div className="min-h-screen px-[5%] pt-32 text-primary-brown">
        {error || "Organisation not found."}
      </div>
    );

  const address = [builder.address, builder.state, builder.postcode]
    .filter(Boolean)
    .join(", ");
  const tags = (builder.services ?? [])
    .slice(0, 5)
    .map((service) => service.name);
  const isAgent = builder.type?.module === "Agents";
  const isBuyerAgent = builder.type?.capability_profile === "buyers-agent" || builder.type?.slug === "buyers-agent";
  const projectCount = projects.length || builder.builder_project_count || 0;
  const serviceAreaLabel = builder.service_areas?.length
    ? builder.service_areas.slice(0, 2).join(" & ")
    : [builder.state, builder.postcode].filter(Boolean).join(" ");

  const viewModel: BuilderHeaderModel = {
    id: builder.id,
    is_favourite: builder.is_favourite,
    isVerified: builder.is_verified,
    name: builder.name,
    type: builder.type?.name,
    registration: builder.is_verified
      ? "Verified organisation"
      : "Organisation",
    address: address || null,
    rating: Number(builder.rating || 0),
    reviewsCount: builder.reviews_count ?? 0,
    licensedStaffSeats: builder.licensed_staff_seats,
    bannerImage: builder.banner_url || BuilderBackground,
    logo: builder.logo_url || BusinessPlaceholder,
  };

  const aboutData = {
    name: builder.name,
    description: builder.description?.trim() || (tags.length
      ? `Services offered: ${tags.join(", ")}.`
      : "No description has been provided."),
  };

  const quickViewIcon = (icon: typeof Home03Icon) => (
    <HugeiconsIcon icon={icon} size={24} className="text-primary-light-brown shrink-0" />
  );

  const quickViewItems: QuickViewItem[] = [
    {
      icon: quickViewIcon(Home03Icon),
      title: builder.type?.name || (isBuyerAgent ? "Buyer's Agent" : isAgent ? "Real Estate Agency" : "Builder"),
      description: builder.is_verified ? "Verified organisation on Briksy" : "Registered organisation",
    },
    ...(builder.services?.length
      ? [{
          icon: quickViewIcon(ToolsIcon),
          title: `${builder.services.length} ${builder.services.length === 1 ? "Service" : "Services"}`,
          description: builder.services.slice(0, 2).map((s) => s.name).join(", "),
        }]
      : []),
    ...(propertyCount > 0 || projectCount > 0
      ? [{
          icon: quickViewIcon(Building03Icon),
          title: propertyCount > 0
            ? `${propertyCount} Published ${propertyCount === 1 ? "Listing" : "Listings"}`
            : `${projectCount} Active ${projectCount === 1 ? "Project" : "Projects"}`,
          description: propertyCount > 0 && projectCount > 0
            ? `${projectCount} builder ${projectCount === 1 ? "project" : "projects"} showcased`
            : `Listings by ${builder.name}`,
        }]
      : []),
    ...(builder.service_areas?.length || address
      ? [{
          icon: quickViewIcon(Location01Icon),
          title: builder.service_areas?.length
            ? `${builder.service_areas.length} Service ${builder.service_areas.length === 1 ? "Area" : "Areas"}`
            : "Location",
          description: builder.service_areas?.length
            ? builder.service_areas.slice(0, 3).join(", ")
            : [builder.state, builder.postcode].filter(Boolean).join(" ") || address,
        }]
      : []),
    ...(Number(builder.rating) > 0
      ? [{
          icon: quickViewIcon(StarAward01Icon),
          title: `${Number(builder.rating).toFixed(1)} Rating`,
          description: builder.reviews_count
            ? `Based on ${builder.reviews_count} ${builder.reviews_count === 1 ? "review" : "reviews"}`
            : "Customer rating on Briksy",
        }]
      : []),
  ].slice(0, 4);

  const aboutStats: BuilderStatItem[] = [
    ...(builder.established_year
      ? [{
          icon: Calendar03Icon,
          value: `${Math.max(1, new Date().getFullYear() - builder.established_year)}+`,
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
    ...(Number(builder.rating) > 0
      ? [{
          icon: UserLove01Icon,
          value: Number(builder.rating).toFixed(1),
          label: builder.reviews_count
            ? `Rating (${builder.reviews_count} ${builder.reviews_count === 1 ? "review" : "reviews"})`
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
    ...(builder.services?.length
      ? [{
          icon: ToolsIcon,
          value: `${builder.services.length}`,
          label: `Specialised ${builder.services.length === 1 ? "Service" : "Services"}`,
        }]
      : []),
    ...(builder.is_verified
      ? [{
          icon: SecurityCheckIcon,
          value: "Verified",
          label: "by Briksy",
        }]
      : []),
  ].slice(0, 4);

  const rawServiceAreas = Array.isArray(builder.service_areas)
    ? builder.service_areas
    : typeof builder.service_areas === "string"
      ? (builder.service_areas as string).split(",")
      : [];
  const serviceSuburbs = Array.from(
    new Set([
      ...rawServiceAreas.flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean),
      ...(builder.services ?? [])
        .flatMap((s) => (s.service_area ? s.service_area.split(",") : []))
        .map((s) => s.trim())
        .filter(Boolean),
    ]),
  );
  const serviceAreaGeometry =
    builder.service_area_geometry ||
    builder.services?.find((s) => s.service_area_geometry)?.service_area_geometry ||
    null;
  const primaryServiceAreaText =
    builder.services?.find((s) => s.service_area)?.service_area || null;
  const hasServiceArea = Boolean(
    serviceSuburbs.length ||
      serviceAreaGeometry ||
      primaryServiceAreaText ||
      address ||
      (builder.latitude != null &&
        builder.longitude != null &&
        Number.isFinite(Number(builder.latitude)) &&
        Number.isFinite(Number(builder.longitude)) &&
        !(Number(builder.latitude) === 0 && Number(builder.longitude) === 0)),
  );

  const shortItems = marketingReelsToItems([
    ...(builder.shorts ?? []),
    ...(builder.reel_urls ?? []).map((url, index) => ({ id: `reel-url-${index}`, url })),
  ]);

  const reviewsList = builder.reviews ?? [];
  const reviewsCount = builder.reviews_count ?? reviewsList.length;
  const reviewsData = {
    overall: Number(builder.rating || 0),
    count: reviewsCount,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
    list: reviewsList,
  };

  const tabs: BuilderTabItem[] = [
    { id: "overview", label: "Overview" },
    { id: "about", label: "About" },
    ...((builder.services?.length ?? 0) > 0 ? [{ id: "services", label: "Services" }] : []),
    ...(hasServiceArea ? [{ id: "service-area", label: "Service Area" }] : []),
    ...(!isBuyerAgent && homes.length > 0 ? [{ id: "homes", label: "Homes" }] : []),
    ...(shortItems.length > 0 ? [{ id: "shorts", label: "Shorts" }] : []),
    { id: "reviews", label: "Reviews" },
    ...(projects.length > 0 ? [{ id: "projects", label: "Projects" }] : []),
  ];

  return (
    <div className="min-h-screen  md:mt-20 mt-0 font-helvetica bg-[#F8F4EE] flex flex-col  md:pb-0">
      <main className="flex-1 w-full max-w-[1920px] mx-auto sm:px-8 lg:px-20 pb-6 md:py-6">
        <div className="hidden md:flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              {
                label: isBuyerAgent ? "Buyer Agents" : isAgent ? "Agents" : "Builders",
                href: isBuyerAgent ? "/result?type=agents&tab=buyer" : isAgent ? "/result?type=agents" : "/result?type=builders",
              },
              { label: builder.name },
            ]}
          />
          <div className="hidden md:flex items-center gap-4 text-primary-brown text-[0.875rem] font-medium self-end sm:self-auto mb-6 sm:mb-0">
            <button className="flex items-center gap-2 hover:opacity-70 transition cursor-pointer">
              <Share size={18} /> Share
            </button>
            <FavoriteButton
              variant="inline"
              showText
              iconSize={18}
              targetId={builder.id}
              targetType="organization"
              className="hover:opacity-70 transition text-primary-brown"
            />
          </div>
        </div>
        <div className="flex flex-col lg:flex-row gap-12 items-start relative">
          <div className="flex-1 min-w-0 flex flex-col gap-6 md:gap-8 w-full">
            <BuilderHeader builder={viewModel} />
            <div className="flex flex-col px-4 md:px-0 gap-8 md:gap-10">
              <BuilderTabs tabs={tabs} />
              <div id="overview">
                <BriksyQuickView items={quickViewItems} />
              </div>
              <div id="about">
                <BuilderAbout about={aboutData} stats={aboutStats} />
              </div>
              {(builder.services?.length ?? 0) > 0 && (
                <div id="services">
                  <BuilderServices services={builder.services} />
                </div>
              )}
              {hasServiceArea && (
                <div id="service-area">
                  <BuilderServiceArea
                    suburbs={serviceSuburbs}
                    geometry={serviceAreaGeometry}
                    serviceArea={primaryServiceAreaText}
                    lat={builder.latitude}
                    lng={builder.longitude}
                    address={address || null}
                  />
                </div>
              )}
              {!isBuyerAgent && (
                <div id="homes">
                  <BuilderHomes
                    homes={homes}
                    propertiesHref={`/result?type=property&organization_slug=${encodeURIComponent(builder.slug || "")}`}
                    description={`${propertyCount} published propert${propertyCount === 1 ? "y" : "ies"} for ${builder.name}.`}
                  />
                </div>
              )}
              {shortItems.length > 0 && (
                <div id="shorts">
                  <DetailShorts reels={shortItems} />
                </div>
              )}
              <div id="reviews">
                <Reviews name={builder.name} data={reviewsData} />
              </div>
              {projects.length > 0 && (
                <div id="projects" className="overflow-hidden ">
                  <BuilderProjects projects={projects} builderName={builder.name} builderLogo={builder.logo_url || BusinessPlaceholder} />
                </div>
              )}
            </div>
          </div>
          <div className="w-full hidden lg:flex lg:w-[360px] shrink-0 lg:sticky lg:top-28">
            <BuilderSidebar
              name={builder.name}
              address={[builder.address, builder.state, builder.postcode].filter(Boolean).join(", ") || null}
              contactPhone={builder.contact?.phone || null}
              contactEmail={builder.contact?.email || null}
              website={builder.website || null}
              isAgent={isAgent}
              isBuyerAgent={isBuyerAgent}
              onCall={
                builder.contact?.phone
                  ? () => {
                      window.location.href = `tel:${builder.contact!.phone}`;
                    }
                  : undefined
              }
              onEnquiry={() => {
                setEnquiryError(null);
                setEnquirySuccess(null);
                setIsEnquiryOpen(true);
              }}
            />
          </div>

        </div>

        {/* Similar Builders Section */}
        <SimilarSection type="builder" currentId={id} className="px-4 sm:px-0" />
      </main>
      <div className="sticky bottom-0 z-20">
        <MobileStickyAction
          price="Contact"
          onEnquiry={() => {
            setEnquiryError(null);
            setEnquirySuccess(null);
            setIsEnquiryOpen(true);
          }}
        /></div>

      <EnquiryModal
        open={isEnquiryOpen}
        companyName={builder.name}
        initialSubject={`${builder.name} enquiry`}
        submitting={enquirySubmitting}
        error={enquiryError}
        success={enquirySuccess}
        onClose={() => setIsEnquiryOpen(false)}
        onSubmit={async (values) => {
          setEnquirySubmitting(true);
          setEnquiryError(null);
          try {
            const result = await createInquiry({
              organization_id: builder.id,
              lead_source: "builder_profile",
              subject: values.subject,
              interested_in: ["property_information"],
              message: values.message,
              seeker_name: values.seeker_name,
              seeker_email: values.seeker_email,
              seeker_phone: values.seeker_phone || null,
            });
            setEnquirySuccess(result.data?.email_delivery?.status !== "sent"
              ? `${result.message} Our team can still view it.`
              : "Your enquiry has been sent successfully.");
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
};

export default BuilderDetail;
