import StaffGrid from '../../../../components/grids/StaffGrid';
import { SwiperScroll, SwiperSection } from '../../../../components/swiper';
import PropertyGridCard from '../../../../components/cards/property/PropertyGridCard';
import type { Property } from '../../../../types/property';
import type { PublicBuilderProject, PublicOrganization } from '../../../../api/seeker/organization.api';
import ProjectPlaceholder from '../../../../assets/place holder/builderbg.svg';
import BusinessPlaceholder from '../../../../assets/place holder/bussinessholder.svg';
import ServicePlaceholder from '../../../../assets/place holder/serviceholder.svg';
import { SafeImage } from '../../../../components/custom/SafeImage';
import { PhotoTourModal, type Media } from '../../../../components/custom/PhotoTourModal';
import { resolveMediaUrl } from '../../../../utils/mediaUrl';
import { Check, ChevronDown, ChevronRight, Play } from 'lucide-react';
import { useState } from 'react';
import { ServiceAreaMap, type ServiceAreaGeometry } from '../../shared/ServiceAreaMap';

export function BuilderSnapshot({ snapshot }: { snapshot: Record<string, number> }) {
  const formatMoney = (val: number) => `$${val / 1000}k`;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h2 className="text-[1.25rem] font-medium text-primary-brown">Build performance snapshot</h2>
        <p className="text-[0.875rem] text-primary-light-brown">
          In the last 12 months Harkaway Homes completed 62 homes and started 18 new builds across south-west Sydney.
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
        className="text-[1.25rem] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]"
      >
        Our Services
      </h2>

      <SwiperScroll slideClassName="!w-[220px] sm:!w-[232px] !h-auto flex" spaceBetween={12} fadeColor="#F8F4EE">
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

  if (!suburbs.length && !hasMapLocation) return null;

  const visibleSuburbs = expanded ? suburbs : suburbs.slice(0, 12);

  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-service-area-title">
      <h2
        id="builder-service-area-title"
        className="text-[1.25rem] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]"
      >
        Service Area
      </h2>

      <div className="flex flex-col md:flex-row gap-6 items-start w-full">
        <div className="w-full md:w-[50%] lg:w-[52%] h-[200px] sm:h-[210px] rounded-[14px] overflow-hidden border border-[#EDE8E4] bg-[#EFEAE3] shrink-0">
          <ServiceAreaMap
            location={{
              geometry,
              serviceArea: serviceArea || suburbs[0] || address,
              lat,
              lng,
              address,
            }}
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-3.5 w-full">
          <h3 className="text-[1rem] font-medium text-primary-brown">
            Suburbs we covered
          </h3>

          {suburbs.length > 0 ? (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5">
                {visibleSuburbs.map((suburb) => (
                  <div
                    key={suburb}
                    className="flex items-center gap-2 text-[0.875rem] text-primary-light-brown min-w-0"
                  >
                    <Check size={15} className="text-primary-brown shrink-0" />
                    <span className="truncate">{suburb}</span>
                  </div>
                ))}
              </div>

              {suburbs.length > 12 && (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="w-fit inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-[#8B6F54] hover:text-primary-brown transition-colors cursor-pointer mt-1"
                >
                  <span>{expanded ? 'show less' : 'view all'}</span>
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
                  />
                </button>
              )}
            </>
          ) : (
            <p className="text-[0.875rem] text-primary-light-brown">
              {address || 'No suburbs added yet.'}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export function BuilderHomes({ homes, description, propertiesHref }: { homes: Property[]; description?: string; propertiesHref?: string }) {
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
          Based on 62 homes completed by Harkaway Homes in the last 12 months.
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
          Showing {team.length} team members at Harkaway Homes.
        </p>
      </div>
      <StaffGrid item={team} />
    </div>
  );
}
