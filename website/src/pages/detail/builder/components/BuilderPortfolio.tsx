import StaffGrid from '../../../../components/grids/StaffGrid';
import { SwiperSection } from '../../../../components/swiper';
import PropertyGridCard from '../../../../components/cards/property/PropertyGridCard';
import type { Property } from '../../../../types/property';
import type { PublicBuilderProject, PublicOrganization } from '../../../../api/seeker/organization.api';
import ProjectPlaceholder from '../../../../assets/place holder/builderbg.svg';
import BusinessPlaceholder from '../../../../assets/place holder/bussinessholder.svg';
import ServicePlaceholder from '../../../../assets/place holder/serviceholder.svg';
import { SafeImage } from '../../../../components/custom/SafeImage';
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ServiceAreaMap, type ServiceAreaGeometry } from '../../service/components/ServiceDetails';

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
  const [showAll, setShowAll] = useState(false);

  if (!services.length) return null;

  const visibleServices = showAll ? services : services.slice(0, 4);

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
      <div className="flex items-center justify-between gap-4">
        <h2
          id="builder-services-title"
          className="text-[1.25rem] sm:text-[1.375rem] font-medium leading-[28px] text-[#222222]"
        >
          Our Services
        </h2>

        {services.length > 4 && (
          <button
            type="button"
            onClick={() => setShowAll((prev) => !prev)}
            className="inline-flex items-center gap-1 text-[0.875rem] font-medium text-[#8B6F54] hover:text-primary-brown transition-colors cursor-pointer"
          >
            <span>{showAll ? 'Show less' : 'View All'}</span>
            <ChevronRight size={16} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 w-full">
        {visibleServices.map((service) => {
          const subtitle = getSubtitle(service);
          return (
            <Link
              key={service.id}
              to={`/service/${service.id}`}
              className="group bg-white rounded-[14px] overflow-hidden border border-[#EDE8E4]/70 shadow-2xs flex flex-col hover:shadow-sm transition-shadow"
            >
              <div className="w-full h-[140px] overflow-hidden bg-[#F0EAE5]">
                <SafeImage
                  src={service.images?.[0]?.url}
                  fallback={ServicePlaceholder}
                  alt={service.name}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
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
            </Link>
          );
        })}
      </div>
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
