import { SwiperScroll, SwiperSection } from '../../../../components/swiper';
import PropertyGridCard from '../../../../components/cards/property/PropertyGridCard';
import type { Property } from '../../../../types/property';
import type { PublicBuilderProject, PublicDisplayHome, PublicHomeDesign, PublicHouseLandPackage, PublicOrganization, PublicCatalogueMedia } from '../../../../api/seeker/organization.api';
import ProjectPlaceholder from '../../../../assets/place holder/builderbg.svg';
import BusinessPlaceholder from '../../../../assets/place holder/bussinessholder.svg';
import ServicePlaceholder from '../../../../assets/place holder/serviceholder.svg';
import { SafeImage } from '../../../../components/custom/SafeImage';
import { PhotoTourModal, type Media } from '../../../../components/custom/PhotoTourModal';
import { resolveMediaUrl } from '../../../../utils/mediaUrl';
import { ChevronRight, Play } from 'lucide-react';
import { useState } from 'react';
import { ServiceAreaMap, type ServiceAreaGeometry } from '../../shared/ServiceAreaMap';
import StaffGrid from '../../../../components/grids/StaffGrid';
import { Link } from 'react-router-dom';

export function BuilderSnapshot({ snapshot }: { snapshot: Record<string, number> }) {
  const formatMoney = (val: number) => `$${val / 1000}k`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-[1.25rem] font-medium text-primary-brown">Build performance snapshot</h2>
        <p className="text-[0.875rem] text-primary-light-brown">
          Performance metrics supplied by this builder.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        <div>
          <h3 className="text-[0.875rem] font-medium text-primary-brown mb-3">New home builds</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{formatMoney(snapshot.medianBuildPrice)}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Median build price</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{snapshot.medianBuildTime} weeks</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Median build time</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{snapshot.homesCompleted}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Homes completed</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{snapshot.underConstruction}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Under construction</div>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-[0.875rem] font-medium text-primary-brown mb-3">House and land</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{formatMoney(snapshot.medianPackagePrice)}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Median package price</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{snapshot.packagesAvailable}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Packages available</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{snapshot.displayHomesOpen}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Display homes open</div>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
              <div className="text-[1.25rem] md:text-[1.5rem] font-medium text-primary-brown">{snapshot.estates}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Estates</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BuilderServices({
  services = [],
}: {
  services?: NonNullable<PublicOrganization['services']>;
}) {
  if (!services.length) return null;

  const getSubtitle = (service: NonNullable<PublicOrganization['services']>[number]) => {
    if (service.description?.trim()) return service.description.trim();
    if (service.rate_from != null && service.rate_to != null) {
      return `$${service.rate_from.toLocaleString()} – $${service.rate_to.toLocaleString()}`;
    }
    if (service.starting_price != null) {
      return `From $${service.starting_price.toLocaleString()}`;
    }
    return service.service_area?.trim() || null;
  };

  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-services-title">
      <h2
        id="builder-services-title"
        className="text-[18px] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]"
      >
        Our services
      </h2>

      <SwiperScroll slideClassName="!w-[180px] sm:!w-[232px] !h-auto flex" spaceBetween={12} fadeColor="#F8F4EE">
        {services.map((service) => {
          const subtitle = getSubtitle(service);
          return (
            <div
              key={service.id}
              className="w-full h-full bg-white rounded-[14px] overflow-hidden border border-[#EDE8E4]/70 shadow-2xs flex flex-col"
            >
              <div className="w-full h-[140px] shrink-0 overflow-hidden bg-[#F0EAE5]">
                <SafeImage
                  src={service.images?.[0]?.url}
                  fallback={ServicePlaceholder}
                  alt={service.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 flex flex-col gap-1">
                <h3 className="text-[0.875rem] font-medium leading-[20px] text-primary-brown truncate">
                  {service.name}
                </h3>
                {subtitle && (
                  <p className="text-[0.8125rem] font-normal leading-[18px] text-primary-light-brown line-clamp-2">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </SwiperScroll>
    </section>
  );
}

export function RecentProjects({ services = [] }: { services?: NonNullable<PublicOrganization['services']> }) {
  const [tour, setTour] = useState<{ tab: 'photos' | 'videos'; index: number } | null>(null);
  const unique = (urls: (string | undefined)[]) =>
    [...new Set(urls.map((u) => resolveMediaUrl(u)).filter((u): u is string => Boolean(u)))];

  const photos: Media[] = unique(services.flatMap((s) => s.images?.map((i) => i.url) ?? [])).map((src) => ({ src }));
  const videos: Media[] = unique(services.flatMap((s) => s.videos?.map((v) => v.url) ?? [])).map((videoUrl) => ({ videoUrl, type: 'video' }));
  if (!photos.length && !videos.length) return null;

  const tiles = [
    ...photos.slice(0, videos.length ? 3 : 4).map((m, index) => ({ ...m, tab: 'photos' as const, index })),
    ...videos.map((m, index) => ({ ...m, tab: 'videos' as const, index })),
  ].slice(0, 4);

  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="recent-projects-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="recent-projects-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]">
          Recent Projects
        </h2>
        <button
          type="button"
          onClick={() => setTour({ tab: photos.length ? 'photos' : 'videos', index: 0 })}
          className="inline-flex items-center gap-1 text-[0.875rem] font-medium text-[#8B6F54] hover:text-primary-brown cursor-pointer"
        >
          <span>View All</span>
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
        {tiles.map((item, idx) => (
          <button
            key={item.src || item.videoUrl || idx}
            type="button"
            onClick={() => setTour({ tab: item.tab, index: item.index })}
            className="group relative aspect-[4/5] w-full rounded-[14px] overflow-hidden bg-[#EFEAE3] cursor-pointer"
          >
            {item.tab === 'videos' ? (
              <>
                <video src={`${item.videoUrl}#t=0.1`} muted playsInline preload="metadata" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
                <span className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="flex items-center justify-center w-11 h-11 rounded-full bg-white/85 shadow-sm">
                    <Play size={18} className="text-primary-brown ml-0.5" fill="currentColor" />
                  </span>
                </span>
              </>
            ) : (
              <SafeImage src={item.src} fallback={ProjectPlaceholder} alt={`Recent project ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
            )}
          </button>
        ))}
      </div>

      <PhotoTourModal isOpen={Boolean(tour)} title="Recent Projects" photos={photos} videos={videos} initialTab={tour?.tab} initialIndex={tour?.index ?? 0} onClose={() => setTour(null)} />
    </section>
  );
}

export function BuilderServiceArea({
  suburbs = [],
  geometry,
  serviceArea,
  lat,
  lng,
  address,
}: {
  suburbs?: string[];
  geometry?: ServiceAreaGeometry | null;
  serviceArea?: string | null;
  lat?: number | null;
  lng?: number | null;
  address?: string | null;
}) {
  const [expanded, setExpanded] = useState(false);

  const hasMapLocation = Boolean(
    geometry?.coordinates?.[0]?.length ||
      serviceArea ||
      address ||
      suburbs.length ||
      (lat != null && lng != null && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng)) && !(Number(lat) === 0 && Number(lng) === 0)),
  );

  const areas = Array.from(
    new Set(
      (suburbs.length > 0 ? suburbs : address ? [address] : [])
        .flatMap((entry) => entry.split(','))
        .map((entry) => entry.trim())
        .filter(Boolean),
    ),
  );

  if (!areas.length && !hasMapLocation) return null;

  const visibleAreas = expanded ? areas : areas.slice(0, 6);

  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-service-area-title">
      <h2
        id="builder-service-area-title"
        className="text-[18px] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]"
      >
        Service area
      </h2>

      <div className="flex flex-col lg:flex-row gap-4 sm:gap-6 items-start w-full">
        <div className="w-full lg:w-[52%] h-[185px] sm:h-[210px] rounded-2xl overflow-hidden border border-[#EDE8E4] bg-[#EFEAE3] shrink-0">
          <ServiceAreaMap
            location={{
              geometry,
              serviceArea: serviceArea || areas[0] || address,
              lat,
              lng,
              address,
            }}
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-3.5 w-full">
          <h3 className="hidden lg:block text-[1rem] font-medium text-primary-brown">
            Suburbs we covered
          </h3>

          {areas.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              {visibleAreas.map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center rounded-full border border-[#EDE8E4] bg-white px-4 py-2 text-[13px] text-primary-brown max-w-full truncate"
                >
                  {area}
                </span>
              ))}

              {areas.length > 6 && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="inline-flex items-center rounded-full border border-[#EDE8E4] bg-white px-4 py-2 text-[13px] font-medium text-primary-brown hover:bg-white-50 transition cursor-pointer"
                >
                  {expanded ? 'Show less' : `+${areas.length - 6} more`}
                </button>
              )}
            </div>
          ) : (
            <span className="inline-flex w-fit items-center rounded-full border border-[#EDE8E4] bg-white px-4 py-2 text-[13px] text-[#7C5F42]">
              No suburbs added yet.
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export function BuilderHomes({ homes, description, propertiesHref }: { homes: Property[]; description?: string; propertiesHref?: string }) {
  if (!homes.length) return null;
  return (
    <SwiperSection
      title="Our homes"
      subtitle={description || "Real Estate currently published by this organisation."}
      viewAllHref={propertiesHref || '/search?tab=properties'}
      viewAllText="Show all Real Estate"
      items={homes.slice(0, 3)}
      spaceBetween={14}
      variant="detail"
      renderItem={(item) => <PropertyGridCard item={item} />}
    />
  );
}

export function BuilderHomeDesigns({ designs, builderName }: { designs: PublicHomeDesign[]; builderName?: string }) {
  if (!designs.length) return null;
  const money = (value: unknown) => {
    const amount = Number(value);
    return Number.isFinite(amount) && amount > 0 ? "From $" + amount.toLocaleString() + " AUD" : "Contact builder for pricing";
  };
  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-home-designs-title">
      <div className="flex items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-primary-light-brown">Design catalogue</p>
          <h2 id="builder-home-designs-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium text-[#222222]">Home designs</h2>
          <p className="text-[0.875rem] text-primary-light-brown">Explore reusable designs and approved options from {builderName || "this builder"}.</p>
        </div>
        <Link to="/home-designs" className="hidden shrink-0 items-center gap-1 text-sm font-medium text-primary-light-brown hover:text-primary-brown sm:inline-flex">
          View all <ChevronRight size={16} />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {designs.slice(0, 6).map((design) => {
          const specs = design.specifications ?? {};
          const pricing = design.pricing ?? {};
          const image = design.media?.find((item) => item.type === 'image' && item.is_primary)?.url
            || design.media?.find((item) => item.type === 'image')?.url
            || design.facades?.[0]?.images?.[0];
          return (
            <article key={design.id} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#EDE8E4] bg-white shadow-2xs transition-shadow hover:shadow-md">
              <Link to={`/home-design/${design.slug || design.id}`} className="relative block h-[180px] overflow-hidden bg-[#EFEAE3]">
                {image ? <SafeImage src={image} fallback={ProjectPlaceholder} alt={design.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" /> : <img src={ProjectPlaceholder} alt="" className="h-full w-full object-cover" />}
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-medium text-primary-brown">Home design</span>
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/home-design/${design.slug || design.id}`} className="font-medium text-primary-brown hover:underline">{design.name}</Link>
                  {design.reference && <span className="shrink-0 text-xs text-primary-light-brown">{design.reference}</span>}
              </div>
                <p className="text-sm text-primary-light-brown line-clamp-2">{design.short_description || design.description || "Builder home design"}</p>
                <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-primary-light-brown">
                  {specs.bedrooms != null && <span>{String(specs.bedrooms)} beds</span>}
                  {specs.bathrooms != null && <span>{String(specs.bathrooms)} baths</span>}
                  {specs.car_spaces != null && <span>{String(specs.car_spaces)} cars</span>}
                  {specs.total_floor_area_sqm != null && <span>{String(specs.total_floor_area_sqm)} sqm</span>}
                </div>
                <div className="mt-auto flex items-center justify-between gap-3 pt-4">
                  <span className="text-sm font-medium text-primary-brown">{money(pricing.starting_price ?? pricing.base_price)}</span>
                  <Link to={`/home-design/${design.slug || design.id}`} className="shrink-0 text-sm font-medium text-primary-light-brown hover:text-primary-brown">Explore <span aria-hidden="true">→</span></Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function BuilderFaqs({ faqs }: { faqs?: Array<{ question?: string; answer?: string }> }) {
  const items = (faqs ?? []).filter((faq) => faq.question?.trim() && faq.answer?.trim());
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  if (!items.length) return null;
  return <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-faq-title"><h2 id="builder-faq-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium text-[#222222]">Frequently asked questions</h2><div className="divide-y divide-[#EDE8E4] rounded-[14px] border border-[#EDE8E4] bg-white">{items.map((faq, index) => <div key={`${faq.question}-${index}`}><button type="button" className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left text-sm font-medium text-primary-brown" aria-expanded={openIndex === index} onClick={() => setOpenIndex((current) => current === index ? null : index)}><span>{faq.question}</span><span aria-hidden="true" className="text-lg">{openIndex === index ? '−' : '+'}</span></button>{openIndex === index && <p className="px-4 pb-4 text-sm leading-6 text-primary-light-brown">{faq.answer}</p>}</div>)}</div></section>;
}

const formatPackagePrice = (value: number | string | null | undefined) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? `$${amount.toLocaleString()} AUD` : 'Contact builder for pricing';
};

const catalogueImage = (media: PublicCatalogueMedia[] | undefined, legacyImages: string[] | null | undefined) =>
  media?.filter((item) => item.type === 'image').sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)).find((item) => item.is_primary)?.url
  || media?.find((item) => item.type === 'image')?.url
  || legacyImages?.[0]
  || ProjectPlaceholder;

export function BuilderDisplayHomes({ homes, onEnquire }: { homes: PublicDisplayHome[]; onEnquire: (home: PublicDisplayHome) => void }) {
  if (!homes.length) return null;
  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-display-homes-title">
      <div><h2 id="builder-display-homes-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium text-[#222222]">Display homes</h2><p className="text-[0.875rem] text-primary-light-brown">Visit a completed home and speak with the builder team.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {homes.slice(0, 6).map((home) => <article key={home.id} className="overflow-hidden rounded-[14px] border border-[#EDE8E4] bg-white shadow-2xs"><Link to={`/display-home/${home.slug || home.id}`}><SafeImage src={catalogueImage(home.media, home.images)} fallback={ProjectPlaceholder} alt={home.name} className="h-36 w-full object-cover" /></Link><div className="p-4"><h3 className="font-medium text-primary-brown"><Link to={`/display-home/${home.slug || home.id}`} className="hover:underline">{home.name}</Link></h3><p className="mt-1 text-sm text-primary-light-brown">{[home.address, home.suburb, home.state, home.postcode].filter(Boolean).join(', ') || 'Location available on enquiry'}</p>{home.home_design?.name && <p className="mt-2 text-xs text-primary-light-brown">Design: {home.home_design.name}</p>}<button type="button" onClick={() => onEnquire(home)} className="mt-4 rounded-full bg-primary-brown px-4 py-2 text-sm font-medium text-white">Enquire about this display home</button></div></article>)}
      </div>
    </section>
  );
}

export function BuilderHouseLandPackages({ packages, onEnquire }: { packages: PublicHouseLandPackage[]; onEnquire: (item: PublicHouseLandPackage) => void }) {
  if (!packages.length) return null;
  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-packages-title">
      <div><h2 id="builder-packages-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium text-[#222222]">House & land packages</h2><p className="text-[0.875rem] text-primary-light-brown">Explore available land and home combinations from this builder.</p></div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {packages.slice(0, 6).map((item) => <article key={item.id} className="overflow-hidden rounded-[14px] border border-[#EDE8E4] bg-white shadow-2xs"><Link to={`/house-land-package/${item.slug || item.id}`}><SafeImage src={catalogueImage(item.media, item.images)} fallback={ProjectPlaceholder} alt={item.name} className="h-36 w-full object-cover" /></Link><div className="p-4"><h3 className="font-medium text-primary-brown"><Link to={`/house-land-package/${item.slug || item.id}`} className="hover:underline">{item.name}</Link></h3><p className="mt-1 text-lg font-medium text-primary-brown">{item.pricing_status === 'contact_builder' ? 'Contact builder for pricing' : formatPackagePrice(item.total_price)}</p><p className="mt-1 text-sm text-primary-light-brown">{[item.estate_name, item.suburb, item.state, item.postcode].filter(Boolean).join(', ') || 'Location available on enquiry'}</p>{item.home_design?.name && <p className="mt-2 text-xs text-primary-light-brown">Home design: {item.home_design.name}</p>}<button type="button" onClick={() => onEnquire(item)} className="mt-4 rounded-full bg-primary-brown px-4 py-2 text-sm font-medium text-white">Enquire about this package</button></div></article>)}
      </div>
    </section>
  );
}

export function BuilderProjects({ projects, builderName, builderLogo }: { projects: PublicBuilderProject[]; builderName?: string; builderLogo?: string | null }) {
  const [showAllProjects, setShowAllProjects] = useState(false);

  if (!projects.length) return null;

  const visibleProjects = showAllProjects ? projects : projects.slice(0, 3);
  const builderProjectToProperty = (project: PublicBuilderProject): Property => ({
    id: project.id,
    title: project.name,
    address: [project.location, project.state, project.postcode].filter(Boolean).join(', ') || 'Australia',
    location: [project.location, project.state].filter(Boolean).join(', ') || 'Australia',
    image: project.images?.find((item) => item.is_primary)?.url || project.images?.[0]?.url || ProjectPlaceholder,
    price: 0,
    beds: 0,
    baths: 0,
    sqm: 0,
    posterName: builderName || 'Builder project',
    posterAvatar: builderLogo || BusinessPlaceholder,
    badge: project.status ? project.status.replaceAll('_', ' ') : 'Project',
    lat: 0,
    lng: 0,
    isFavourite: false,
  });

  const renderProjectCard = (project: PublicBuilderProject) => {
    return <PropertyGridCard item={builderProjectToProperty(project)} targetUrl={`/builder-project/${project.id}`} />;
  };

  return (
    <section className="flex flex-col gap-6" aria-labelledby="builder-projects-title">
      {showAllProjects ? (
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 id="builder-projects-title" className="text-[1.25rem] font-medium text-primary-brown">Our projects</h2>
            <p className="text-[0.875rem] text-primary-light-brown">Developments and projects from this builder.</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visibleProjects.map((project) => <div key={project.id}>{renderProjectCard(project)}</div>)}
          </div>
        </div>
      ) : (
        <SwiperSection
          title="Our projects"
          subtitle="Developments and projects from this builder."
          showViewAll={false}
          items={visibleProjects}
          spaceBetween={14}
          variant="detail"
          renderItem={(project) => renderProjectCard(project)}
        />
      )}
      {projects.length > 3 && (
        <div>
          <button type="button" onClick={() => setShowAllProjects((current) => !current)} className="mt-2 inline-block rounded-lg border border-white-100 bg-white px-5 py-2 text-[0.875rem] font-medium text-primary-brown transition-colors hover:bg-white-50">
            {showAllProjects ? 'Show fewer Projects' : 'Show all Projects'}
          </button>
        </div>
      )}
    </section>
  );
}

type PerformanceRow = { built: number; medianPrice: number; medianTime: number };

export function BuilderPerformance({ performance }: { performance: { singleStorey: PerformanceRow; doubleStorey: PerformanceRow; knockdown: PerformanceRow } }) {
  const formatMoney = (val: number) => `$${val / 1000}k`;
  const rows = [
    { label: 'Single storey', data: performance.singleStorey },
    { label: 'Double storey', data: performance.doubleStorey },
    { label: 'Knockdown rebuild', data: performance.knockdown },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-[1.25rem] font-medium text-primary-brown">Build performance by home type</h2>
        <p className="text-[0.875rem] text-primary-light-brown">
          Based on the builder's published performance data.
        </p>
      </div>

      <div className="flex flex-col w-full border-t border-gray-50">
        {rows.map((row, i) => (
          <div key={row.label} className={`flex flex-col md:flex-row items-start md:items-center py-5 ${i !== rows.length - 1 ? 'border-b border-gray-50' : ''}`}>
            <div className="flex-1 min-w-[200px] mb-4 md:mb-0">
              <div className="text-[0.875rem] font-medium text-primary-brown">{row.label}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">{row.data.built} built</div>
            </div>

            <div className="flex-1 min-w-[200px] mb-4 md:mb-0">
              <div className="text-[0.875rem] font-medium text-primary-brown">{formatMoney(row.data.medianPrice)}</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Median price</div>
            </div>

            <div className="flex-1 min-w-[200px]">
              <div className="text-[0.875rem] font-medium text-primary-brown">{row.data.medianTime} weeks</div>
              <div className="text-[0.75rem] text-primary-light-brown mt-1">Median build time</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BuilderTeam({ team }: { team: Record<string, unknown>[] }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-[1.25rem] font-medium text-primary-brown">The team</h2>
        <p className="text-[0.875rem] text-primary-light-brown">
          Showing {team.length} team members at this builder.
        </p>
      </div>
      <StaffGrid item={team} />
    </div>
  );
}
