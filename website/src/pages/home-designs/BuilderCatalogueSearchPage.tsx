import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchDisplayHomes, searchHouseLandPackages, type PublicDisplayHome, type PublicHouseLandPackage } from '../../api/seeker/organization.api';
import { SafeImage } from '../../components/custom/SafeImage';
import ResultsSkeleton from '../../components/skeletons/ResultsSkeleton';
import ProjectPlaceholder from '../../assets/lazy/largerspace.svg';

type Props = { kind: 'display' | 'package' };
type Item = PublicDisplayHome | PublicHouseLandPackage;

const BuilderCatalogueSearchPage = ({ kind }: Props) => {
  const [params, setParams] = useSearchParams();
  const search = params.get('search') || '';
  const state = params.get('state') || '';
  const minPrice = params.get('min_price') || '';
  const maxPrice = params.get('max_price') || '';
  const requestKey = `${kind}|${search}|${state}|${minPrice}|${maxPrice}`;
  const [loaded, setLoaded] = useState<{ key: string; items: Item[] }>({ key: '', items: [] });
  const loading = loaded.key !== requestKey;
  const items = loaded.key === requestKey ? loaded.items : [];

  useEffect(() => {
    let active = true;
    const request = kind === 'display'
      ? searchDisplayHomes({ search: search || undefined, state: state || undefined })
      : searchHouseLandPackages({ search: search || undefined, state: state || undefined, min_price: minPrice || undefined, max_price: maxPrice || undefined });
    void request
      .then((response) => { if (active) setLoaded({ key: requestKey, items: response.data || [] }); })
      .catch(() => { if (active) setLoaded({ key: requestKey, items: [] }); });
    return () => { active = false; };
  }, [requestKey, kind, search, state, minPrice, maxPrice]);

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next);
  };
  const title = kind === 'display' ? 'Find a display home' : 'House & land packages';
  const image = (item: Item) => item.media?.find((media) => media.type === 'image' && media.is_primary)?.url || item.media?.find((media) => media.type === 'image')?.url || item.images?.[0];

  return <main className="min-h-screen bg-cream px-4 pb-16 pt-28 sm:px-[5%]"><div className="mx-auto max-w-7xl"><p className="text-sm text-primary-light-brown">Australian builder marketplace</p><h1 className="mt-2 text-3xl font-medium text-primary-brown">{title}</h1><p className="mt-2 max-w-2xl text-primary-light-brown">{kind === 'display' ? 'Explore published display homes, locations and builder visit information.' : 'Compare published house and land opportunities from Australian builders.'}</p><div className="mt-8 grid gap-3 rounded-2xl bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"><input value={search} onChange={(event) => update('search', event.target.value)} placeholder="Search name, estate or suburb" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none lg:col-span-2" /><input value={state} onChange={(event) => update('state', event.target.value)} placeholder="State" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />{kind === 'package' && <><input type="number" min="0" value={minPrice} onChange={(event) => update('min_price', event.target.value)} placeholder="Min price (AUD)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" /><input type="number" min="0" value={maxPrice} onChange={(event) => update('max_price', event.target.value)} placeholder="Max price (AUD)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" /></>}</div>{loading ? <ResultsSkeleton count={8} className="mt-8" gridClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" /> : items.length === 0 ? <p className="mt-8 rounded-2xl bg-white p-12 text-center text-primary-light-brown">No published records match those filters.</p> : <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{items.map((item) => { const packageItem = kind === 'package' ? item as PublicHouseLandPackage : null; const publicKey = item.slug || item.id; const target = kind === 'display' ? `/display-home/${publicKey}` : `/house-land-package/${publicKey}`; return <article key={item.id} className="overflow-hidden rounded-2xl bg-white shadow-sm"><Link to={target}><SafeImage src={image(item)} fallback={ProjectPlaceholder} alt={item.name} className="h-48 w-full object-cover" /></Link><div className="p-4"><h2 className="font-medium text-primary-brown"><Link to={target}>{item.name}</Link></h2>{item.organization?.name && <p className="mt-1 text-xs text-primary-light-brown">By {item.organization.name}</p>}<p className="mt-2 text-sm text-primary-light-brown">{kind === 'display' ? [item.address, item.suburb, item.state, item.postcode].filter(Boolean).join(', ') || 'Location available on enquiry' : [packageItem?.estate_name, packageItem?.suburb, packageItem?.state, packageItem?.postcode].filter(Boolean).join(', ') || 'Location available on enquiry'}</p>{packageItem && <p className="mt-3 font-medium text-primary-brown">{packageItem.pricing_status === 'contact_builder' ? 'Contact builder for pricing' : packageItem.total_price ? `$${Number(packageItem.total_price).toLocaleString()} AUD` : 'Pricing on request'}</p>}<Link to={target} className="mt-4 inline-block text-sm font-medium text-primary-brown underline">View details</Link></div></article>; })}</div>}</div></main>;
};

export default BuilderCatalogueSearchPage;
