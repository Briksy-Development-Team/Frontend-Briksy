import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchHomeDesigns, type PublicHomeDesign } from '../../api/seeker/organization.api';
import { SafeImage } from '../../components/custom/SafeImage';
import ResultsSkeleton from '../../components/skeletons/ResultsSkeleton';
import ProjectPlaceholder from '../../assets/lazy/largerspace.svg';
import HomeDesignSaveButton from './HomeDesignSaveButton';

const HomeDesignSearchPage = () => {
  const [params, setParams] = useSearchParams();
  const [compare, setCompare] = useState<PublicHomeDesign[]>([]);
  const value = (key: string) => params.get(key) || '';
  const search = value('search');
  const builderId = value('builder_id');
  const state = value('state');
  const bedrooms = value('bedrooms');
  const bathrooms = value('bathrooms');
  const carSpaces = value('car_spaces');
  const storeys = value('storeys');
  const minPrice = value('min_price');
  const maxPrice = value('max_price');
  const minArea = value('min_area_sqm');
  const maxArea = value('max_area_sqm');
  const minLotWidth = value('min_lot_width');
  const minLotDepth = value('min_lot_depth');
  const minLotArea = value('min_lot_area_sqm');
  const architecturalStyle = value('architectural_style');
  const category = value('category');
  const collection = value('collection');
  const serviceArea = value('service_area');
  const sort = value('sort');
  const hasDisplayHomes = value('has_display_homes') === '1';
  const hasPackages = value('has_house_land_packages') === '1';
  const hasCustomisations = value('has_customisations') === '1';
  const requestKey = params.toString();
  const [loaded, setLoaded] = useState<{ key: string; designs: PublicHomeDesign[] }>({ key: '__init__', designs: [] });
  const loading = loaded.key !== requestKey;
  const designs = loaded.key === requestKey ? loaded.designs : [];

  const update = (key: string, nextValue: string) => {
    const next = new URLSearchParams(params);
    if (nextValue) next.set(key, nextValue);
    else next.delete(key);
    setParams(next);
  };

  useEffect(() => {
    let active = true;
    void searchHomeDesigns({
      search: search || undefined, builder_id: builderId || undefined, state: state || undefined,
      bedrooms: bedrooms || undefined, bathrooms: bathrooms || undefined, car_spaces: carSpaces || undefined, storeys: storeys || undefined,
      min_price: minPrice || undefined, max_price: maxPrice || undefined,
      min_area_sqm: minArea || undefined, max_area_sqm: maxArea || undefined,
      min_lot_width: minLotWidth || undefined, min_lot_depth: minLotDepth || undefined, min_lot_area_sqm: minLotArea || undefined,
      architectural_style: architecturalStyle || undefined,
      category: category || undefined, collection: collection || undefined, service_area: serviceArea || undefined,
      has_display_homes: hasDisplayHomes || undefined, has_house_land_packages: hasPackages || undefined,
      has_customisations: hasCustomisations || undefined, sort: sort || undefined,
    }).then((response) => { if (active) setLoaded({ key: requestKey, designs: response.data || [] }); })
      .catch(() => { if (active) setLoaded({ key: requestKey, designs: [] }); });
    return () => { active = false; };
  }, [requestKey, search, builderId, state, bedrooms, bathrooms, carSpaces, storeys, minPrice, maxPrice, minArea, maxArea, minLotWidth, minLotDepth, minLotArea, architecturalStyle, category, collection, serviceArea, hasDisplayHomes, hasPackages, hasCustomisations, sort]);

  const toggleCompare = (design: PublicHomeDesign) => setCompare((current) => {
    if (current.some((item) => item.id === design.id)) return current.filter((item) => item.id !== design.id);
    return current.length < 4 ? [...current, design] : current;
  });
  const money = (design: PublicHomeDesign) => {
    const amount = Number(design.pricing?.starting_price ?? design.pricing?.base_price);
    return amount > 0 ? 'From $' + amount.toLocaleString() + ' AUD' : 'Contact builder for pricing';
  };
  const spec = (design: PublicHomeDesign, key: string) => String(design.specifications?.[key] ?? '—');
  const comparisonRows: Array<[string, (design: PublicHomeDesign) => string]> = [
    ['Builder', (design) => design.organization?.name || '—'], ['Design', (design) => design.name],
    ['Starting price', money], ['Bedrooms', (design) => spec(design, 'bedrooms')],
    ['Bathrooms', (design) => spec(design, 'bathrooms')], ['Parking', (design) => spec(design, 'car_spaces')],
    ['Storeys', (design) => spec(design, 'storeys')], ['Floor area', (design) => spec(design, 'total_floor_area_sqm')],
    ['Minimum lot width', (design) => spec(design, 'minimum_lot_width')], ['Minimum lot depth', (design) => spec(design, 'minimum_lot_depth')],
    ['Display homes', (design) => design.display_homes?.length ? 'Available' : '—'],
    ['House & land packages', (design) => design.house_land_packages?.length ? 'Available' : '—'],
    ['Customisation', (design) => design.interior_options?.length || design.facades?.length ? 'Available' : '—'],
  ];

  return (
    <main className="min-h-screen bg-cream px-4 pb-16 pt-28 sm:px-[5%]"><div className="mx-auto max-w-7xl">
      <div className="mb-8"><p className="text-sm text-primary-light-brown">Australian home design marketplace</p><h1 className="mt-2 text-3xl font-medium text-primary-brown">Find your home design</h1><p className="mt-2 max-w-2xl text-primary-light-brown">Compare reusable designs from builders, then enquire about the right plan, facade and options.</p></div>
      <div className="mb-8 grid gap-3 rounded-2xl bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input value={search} onChange={(event) => update('search', event.target.value)} placeholder="Search designs, references or categories" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none lg:col-span-2" />
        <input value={builderId} onChange={(event) => update('builder_id', event.target.value)} placeholder="Builder ID" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={state} onChange={(event) => update('state', event.target.value)} placeholder="State or service region" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <select value={bedrooms} onChange={(event) => update('bedrooms', event.target.value)} className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown"><option value="">Any beds</option>{[2, 3, 4, 5, 6].map((item) => <option key={item} value={item}>{item}+ beds</option>)}</select>
        <select value={bathrooms} onChange={(event) => update('bathrooms', event.target.value)} className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown"><option value="">Any baths</option>{[1, 2, 3, 4].map((item) => <option key={item} value={item}>{item}+ baths</option>)}</select>
        <select value={carSpaces} onChange={(event) => update('car_spaces', event.target.value)} className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown"><option value="">Any cars</option>{[1, 2, 3, 4].map((item) => <option key={item} value={item}>{item}+ cars</option>)}</select>
        <select value={storeys} onChange={(event) => update('storeys', event.target.value)} className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown"><option value="">Any storeys</option>{[1, 2, 3].map((item) => <option key={item} value={item}>{item}+ storeys</option>)}</select>
        <input value={minPrice} onChange={(event) => update('min_price', event.target.value)} type="number" min="0" placeholder="Min price (AUD)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={maxPrice} onChange={(event) => update('max_price', event.target.value)} type="number" min="0" placeholder="Max price (AUD)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={minArea} onChange={(event) => update('min_area_sqm', event.target.value)} type="number" min="0" placeholder="Min area (sqm)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={maxArea} onChange={(event) => update('max_area_sqm', event.target.value)} type="number" min="0" placeholder="Max area (sqm)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={minLotWidth} onChange={(event) => update('min_lot_width', event.target.value)} type="number" min="0" placeholder="Min lot width (m)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={minLotDepth} onChange={(event) => update('min_lot_depth', event.target.value)} type="number" min="0" placeholder="Min lot depth (m)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={minLotArea} onChange={(event) => update('min_lot_area_sqm', event.target.value)} type="number" min="0" placeholder="Min lot area (sqm)" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={architecturalStyle} onChange={(event) => update('architectural_style', event.target.value)} placeholder="Architectural style" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={category} onChange={(event) => update('category', event.target.value)} placeholder="Category" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={collection} onChange={(event) => update('collection', event.target.value)} placeholder="Collection" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <input value={serviceArea} onChange={(event) => update('service_area', event.target.value)} placeholder="Service area" className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown outline-none" />
        <select value={sort} onChange={(event) => update('sort', event.target.value)} className="rounded-xl border border-warm-border px-4 py-3 text-sm text-primary-brown"><option value="">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="most_viewed">Most viewed</option><option value="most_saved">Most saved</option><option value="oldest">Oldest</option></select>
        <label className="flex items-center gap-2 px-2 text-sm text-primary-brown"><input type="checkbox" checked={hasDisplayHomes} onChange={(event) => update('has_display_homes', event.target.checked ? '1' : '')} /> Display homes</label>
        <label className="flex items-center gap-2 px-2 text-sm text-primary-brown"><input type="checkbox" checked={hasPackages} onChange={(event) => update('has_house_land_packages', event.target.checked ? '1' : '')} /> House &amp; land packages</label>
        <label className="flex items-center gap-2 px-2 text-sm text-primary-brown"><input type="checkbox" checked={hasCustomisations} onChange={(event) => update('has_customisations', event.target.checked ? '1' : '')} /> Customisation available</label>
      </div>
      {compare.length > 0 && <section className="mb-8 overflow-x-auto rounded-2xl bg-white p-4 shadow-sm"><div className="mb-3 flex items-center justify-between"><h2 className="font-medium text-primary-brown">Compare designs ({compare.length}/4)</h2><button type="button" onClick={() => setCompare([])} className="text-sm text-primary-light-brown">Clear</button></div><table className="w-full min-w-[760px] text-left text-sm"><tbody>{comparisonRows.map(([label, getter]) => <tr key={label} className="border-t border-sand-warm"><th className="px-2 py-3 font-medium text-primary-light-brown">{label}</th>{compare.map((item) => <td key={item.id} className="px-2 py-3 text-primary-brown">{getter(item)}</td>)}</tr>)}</tbody></table></section>}
      {loading ? <ResultsSkeleton count={8} gridClassName="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" /> : designs.length === 0 ? <p className="rounded-2xl bg-white p-12 text-center text-primary-light-brown">No published home designs match those filters.</p> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{designs.map((design) => { const image = design.facades?.[0]?.images?.[0]; const selected = compare.some((item) => item.id === design.id); return <article key={design.id} className="overflow-hidden rounded-2xl bg-white shadow-sm"><SafeImage src={image} fallback={ProjectPlaceholder} alt={design.name} className="h-48 w-full object-cover" /><div className="p-4"><div className="flex items-start justify-between gap-2"><h2 className="font-medium text-primary-brown">{design.name}</h2>{design.reference && <span className="text-xs text-primary-light-brown">{design.reference}</span>}</div>{design.organization?.name && <p className="mt-1 text-xs text-primary-light-brown">By {design.organization.name}</p>}<p className="mt-2 line-clamp-2 text-sm text-primary-light-brown">{design.short_description || design.description || 'Builder home design'}</p><div className="mt-3 flex flex-wrap gap-3 text-xs text-primary-light-brown"><span>{spec(design, 'bedrooms')} beds</span><span>{spec(design, 'bathrooms')} baths</span><span>{spec(design, 'car_spaces')} cars</span><span>{spec(design, 'storeys')} storeys</span><span>{spec(design, 'total_floor_area_sqm')} sqm</span></div><p className="mt-4 font-medium text-primary-brown">{money(design)}</p><div className="mt-4 flex items-center gap-3"><HomeDesignSaveButton designId={design.id} builderOrganizationId={design.organization_id} /><button type="button" onClick={() => toggleCompare(design)} className="text-xs text-primary-brown underline">{selected ? 'Remove comparison' : 'Compare'}</button><Link to={'/home-design/' + (design.slug || design.id)} className="inline-flex rounded-full bg-primary-brown px-4 py-2 text-sm font-medium text-white">View design</Link></div></div></article>; })}</div>}
    </div></main>
  );
};

export default HomeDesignSearchPage;
