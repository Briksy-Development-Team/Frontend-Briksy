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
import { Bath, BedDouble, CarFront, ChevronDown, ChevronRight, House, Play } from 'lucide-react';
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

type PropertyFilterTab = 'for_sale' | 'sold' | 'for_rent';

const PROPERTY_FILTER_TABS: { key: PropertyFilterTab; label: string }[] = [
  { key: 'for_sale', label: 'For Sale' },
  { key: 'sold', label: 'Sold' },
  { key: 'for_rent', label: 'For rent' },
];

const matchesPropertyTab = (item: Property, tab: PropertyFilterTab) => {
  const status = item.transactionStatus?.toUpperCase();
  const purpose = item.purpose?.toUpperCase();
  if (tab === 'sold') return status === 'SOLD' || status === 'LEASED';
  if (tab === 'for_rent') return (purpose === 'RENT' || status === 'LEASE') && status !== 'SOLD' && status !== 'LEASED';
  return status !== 'SOLD' && status !== 'LEASED' && purpose !== 'RENT' && status !== 'LEASE';
};

export function BuilderHomes({
  homes,
  organizationName,
}: {
  homes: Property[];
  organizationName?: string;
  description?: string;
  propertiesHref?: string;
}) {
  const defaultTab = PROPERTY_FILTER_TABS.find((t) => homes.some((h) => matchesPropertyTab(h, t.key)))?.key ?? 'for_sale';
  const [activeTab, setActiveTab] = useState<PropertyFilterTab>(defaultTab);

  if (!homes.length) return null;

  const filteredHomes = homes.filter((item) => matchesPropertyTab(item, activeTab));

  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-homes-title">
      <h2 id="builder-homes-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium text-[#222222]">
        {organizationName ? `Properties by ${organizationName} on Briksy` : 'Properties on Briksy'}
      </h2>

      <div className="flex flex-wrap items-center gap-2">
        {PROPERTY_FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`rounded-full border px-4 py-1.5 text-xs sm:text-[0.8125rem] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#342511] bg-[#342511] text-white'
                  : 'border-[#EDE8E4] bg-white text-primary-brown hover:border-primary-brown/40'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredHomes.length > 0 ? (
        <SwiperScroll slideClassName="!w-auto" spaceBetween={14} fadeColor="#F8F4EE">
          {filteredHomes.map((item) => (
            <PropertyGridCard key={item.id} item={item} />
          ))}
        </SwiperScroll>
      ) : (
        <p className="rounded-2xl border border-[#EDE8E4] bg-white px-5 py-8 text-center text-sm text-primary-light-brown">
          No properties in this category.
        </p>
      )}
    </section>
  );
}

const DesignFilterSelect = ({
  value,
  onChange,
  placeholder,
  options,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  options: { value: string; label: string }[];
}) => {
  const isActive = Boolean(value);
  return (
    <div className="relative inline-flex items-center">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
        className={`appearance-none rounded-full border py-1.5 pl-4 pr-8 text-xs sm:text-[0.8125rem] font-medium transition-colors cursor-pointer focus:outline-none ${
          isActive
            ? 'border-[#342511] bg-[#342511] text-white'
            : 'border-[#EDE8E4] bg-white text-primary-brown hover:border-primary-brown/40'
        }`}
      >
        <option value="" className="bg-white text-primary-brown">
          {placeholder}
        </option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value} className="bg-white text-primary-brown">
            {opt.label}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className={`pointer-events-none absolute right-3 ${isActive ? 'text-white' : 'text-primary-brown'}`}
      />
    </div>
  );
};

export function BuilderHomeDesigns({ designs }: { designs: PublicHomeDesign[]; builderName?: string }) {
  const [beds, setBeds] = useState('');
  const [baths, setBaths] = useState('');
  const [cars, setCars] = useState('');
  const [storeys, setStoreys] = useState('');

  if (!designs.length) return null;

  const filteredDesigns = designs.filter((design) => {
    const specs = design.specifications ?? {};
    if (beds && Number(specs.bedrooms ?? 0) < Number(beds)) return false;
    if (baths && Number(specs.bathrooms ?? 0) < Number(baths)) return false;
    if (cars && Number(specs.car_spaces ?? 0) < Number(cars)) return false;
    if (storeys) {
      const s = Number(specs.storeys ?? 0);
      if (storeys === '3' ? s < 3 : s !== Number(storeys)) return false;
    }
    return true;
  });

  const hasFilters = Boolean(beds || baths || cars || storeys);

  return (
    <section className="flex flex-col gap-4 w-full" aria-labelledby="builder-home-designs-title">
      <h2 id="builder-home-designs-title" className="text-[1.25rem] sm:text-[1.375rem] font-medium text-[#222222]">
        Our Properties
      </h2>

      <div className="flex flex-wrap items-center gap-2">
        <DesignFilterSelect
          value={beds}
          onChange={setBeds}
          placeholder="Beds"
          options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: `${n}+ Beds` }))}
        />
        <DesignFilterSelect
          value={baths}
          onChange={setBaths}
          placeholder="Baths"
          options={[1, 2, 3, 4].map((n) => ({ value: String(n), label: `${n}+ Baths` }))}
        />
        <DesignFilterSelect
          value={cars}
          onChange={setCars}
          placeholder="Cars"
          options={[1, 2, 3].map((n) => ({ value: String(n), label: `${n}+ Cars` }))}
        />
        <DesignFilterSelect
          value={storeys}
          onChange={setStoreys}
          placeholder="Storeys"
          options={[
            { value: '1', label: '1 Storey' },
            { value: '2', label: '2 Storeys' },
            { value: '3', label: '3+ Storeys' },
          ]}
        />
      </div>

      {filteredDesigns.length > 0 ? (
        <SwiperScroll slideClassName="!w-auto" spaceBetween={14} fadeColor="#F8F4EE">
          {filteredDesigns.map((design) => {
            const specs = design.specifications ?? {};
            const image =
              design.media?.find((item) => item.type === 'image' && item.is_primary)?.url ||
              design.media?.find((item) => item.type === 'image')?.url ||
              design.facades?.[0]?.images?.[0];
            const specItems = [
              { Icon: BedDouble, value: specs.bedrooms },
              { Icon: Bath, value: specs.bathrooms },
              { Icon: CarFront, value: specs.car_spaces },
            ].filter((s) => s.value != null);

            return (
              <Link
                key={design.id}
                to={`/home-design/${design.slug || design.id}`}
                className="group flex w-[250px] sm:w-[280px] lg:w-[295px] flex-col overflow-hidden rounded-[20px] border border-[#EBEBEB] bg-white text-left transition-colors hover:border-primary"
              >
                <div className="h-[155px] sm:h-[170px] w-full shrink-0 overflow-hidden bg-[#EFEAE3]">
                  <SafeImage
                    loading="lazy"
                    src={image}
                    fallback={ProjectPlaceholder}
                    alt={design.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <h3 className="truncate text-[1rem] font-semibold text-primary-brown">{design.name}</h3>
                  <div className="mt-2 flex items-center gap-2 overflow-hidden whitespace-nowrap text-xs text-primary-brown">
                    {specItems.map(({ Icon, value }, idx) => (
                      <div key={idx} className="flex shrink-0 items-center gap-1">
                        <Icon className="h-3.5 w-3.5 text-primary-brown" />
                        <span>{String(value)}</span>
                        {(idx < specItems.length - 1 || specs.total_floor_area_sqm != null) && (
                          <span className="text-[#BF9F7D] ml-0.5">·</span>
                        )}
                      </div>
                    ))}
                    {specs.total_floor_area_sqm != null && (
                      <div className="flex min-w-0 items-center gap-1">
                        <House className="h-3.5 w-3.5 shrink-0 text-primary-brown" />
                        <span className="truncate">{String(specs.total_floor_area_sqm)} sqm</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-3 border-t border-[#EDE8E1]" />
                  <div className="mt-2.5 flex items-center justify-between gap-2 text-[0.8125rem] font-medium text-primary-brown">
                    <span>Contact us today !</span>
                    <ChevronRight size={16} className="shrink-0 text-[#8B6F54]" />
                  </div>
                </div>
              </Link>
            );
          })}
        </SwiperScroll>
      ) : (
        <div className="flex items-center justify-between rounded-2xl border border-[#EDE8E4] bg-white px-5 py-6 text-sm text-primary-light-brown">
          <span>No home designs match the selected filters.</span>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setBeds('');
                setBaths('');
                setCars('');
                setStoreys('');
              }}
              className="font-medium text-primary-brown underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      )}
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
