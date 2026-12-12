import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { checkLandCompatibility, getHomeDesign, submitBuilderEnquiry, trackBuilderAnalytics, type PublicHomeDesign } from '../../../api/seeker/organization.api';
import { EnquiryModal, type EnquiryValues } from '../shared/EnquiryModal';
import { SafeImage } from '../../../components/custom/SafeImage';
import ProjectPlaceholder from '../../../assets/place holder/builderbg.svg';
import { useSeoMeta } from '../../../utils/seo';

type Compatibility = { status: string; disclaimer: string } | null;

const HomeDesignDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [design, setDesign] = useState<PublicHomeDesign | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [variantId, setVariantId] = useState('');
  const [facadeId, setFacadeId] = useState('');
  const [interiorOptionIds, setInteriorOptionIds] = useState<string[]>([]);
  const [inclusionPackageIds, setInclusionPackageIds] = useState<string[]>([]);
  const [lotWidth, setLotWidth] = useState('');
  const [lotDepth, setLotDepth] = useState('');
  const [lotArea, setLotArea] = useState('');
  const [compatibility, setCompatibility] = useState<Compatibility>(null);
  const [compatibilityLoading, setCompatibilityLoading] = useState(false);
  const [enquiryType, setEnquiryType] = useState<'request_quotation' | 'information_pack'>('request_quotation');

  useEffect(() => {
    if (!id) return;
    void getHomeDesign(id).then((loaded) => {
      setDesign(loaded);
      if (loaded.organization_id) void trackBuilderAnalytics(loaded.organization_id, { event_type: 'home_design_view', home_design_id: loaded.id }).catch(() => undefined);
    }).catch(() => setError('This home design is unavailable.'));
  }, [id]);

  useEffect(() => {
    const onFloorplanClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>('a');
      if (!link || link.textContent?.trim() !== 'Open floorplan') return;
      event.preventDefault();
      const dialog = document.createElement('dialog');
      dialog.style.cssText = 'width:min(96vw,1100px);height:min(92vh,850px);padding:0;border:0;border-radius:18px;background:#1f1b18;color:white;box-shadow:0 24px 80px rgba(0,0,0,.35)';
      const wrapper = document.createElement('div');
      wrapper.style.cssText = 'height:100%;display:flex;flex-direction:column';
      const header = document.createElement('div');
      header.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px 16px;font-size:14px';
      header.textContent = 'Floorplan preview';
      const close = document.createElement('button');
      close.type = 'button';
      close.textContent = 'Close';
      close.style.cssText = 'border:1px solid rgba(255,255,255,.45);border-radius:999px;padding:6px 14px;color:white;background:transparent;cursor:pointer';
      close.onclick = () => dialog.close();
      header.append(close);
      const isPdf = /\.pdf(?:$|[?#])/i.test(link.href);
      const preview = document.createElement(isPdf ? 'iframe' : 'img');
      preview.setAttribute('title', 'Floorplan preview');
      preview.setAttribute('src', link.href);
      preview.style.cssText = 'width:100%;height:100%;flex:1;border:0;background:white;' + (isPdf ? '' : 'object-fit:contain');
      wrapper.append(header, preview);
      dialog.append(wrapper);
      dialog.addEventListener('click', (dialogEvent) => { if (dialogEvent.target === dialog) dialog.close(); });
      dialog.addEventListener('close', () => dialog.remove(), { once: true });
      document.body.append(dialog);
      dialog.showModal();
    };
    document.addEventListener('click', onFloorplanClick);
    return () => document.removeEventListener('click', onFloorplanClick);
  }, []);

  useSeoMeta({
    title: design ? `${design.name} | Home Design | Briksy` : 'Home Design | Briksy',
    description: design?.short_description || design?.description || 'Explore Australian builder home designs on Briksy.',
    image: design?.media?.find((item) => item.type === 'image')?.url,
    jsonLd: design ? { '@context': 'https://schema.org', '@type': 'Product', name: design.name, description: design.short_description || design.description || undefined, brand: design.organization?.name ? { '@type': 'Organization', name: design.organization.name } : undefined } : null,
  });

  if (error) return <main className="min-h-screen px-6 pt-32 text-center text-primary-brown">{error}</main>;
  if (!design) return <main className="min-h-screen px-6 pt-32 text-center text-primary-brown">Loading home design…</main>;

  const selectedVariant = design.variants?.find((variant) => variant.id === variantId);
  const specs = { ...(design.specifications ?? {}), ...(selectedVariant?.specifications ?? {}) };
  const variantLotRequirements = selectedVariant?.minimum_lot_requirements ?? {};
  if (variantLotRequirements.lot_width !== undefined) specs.minimum_lot_width = variantLotRequirements.lot_width;
  if (variantLotRequirements.lot_depth !== undefined) specs.minimum_lot_depth = variantLotRequirements.lot_depth;
  if (variantLotRequirements.lot_area_sqm !== undefined) specs.minimum_lot_area_sqm = variantLotRequirements.lot_area_sqm;
  const pricing = { ...(design.pricing ?? {}), ...(selectedVariant?.pricing ?? {}) };
  const images = design.media?.filter((item) => item.type === 'image') ?? [];
  const videos = design.media?.filter((item) => item.type === 'video') ?? [];
  const floorplans = design.media?.filter((item) => item.type === 'floorplan') ?? [];
  const variantFloorplans = (selectedVariant?.floorplans ?? [])
    .map((item, index) => {
      if (typeof item === 'string') return { id: `variant-floorplan-${index}`, url: item };
      if (item && typeof item === 'object' && 'url' in item && typeof item.url === 'string') return { id: `variant-floorplan-${index}`, url: item.url };
      return null;
    })
    .filter((item): item is { id: string; url: string } => Boolean(item));
  const heroImage = design.media?.find((item) => item.type === 'image' && item.is_primary)?.url || images[0]?.url || design.facades?.[0]?.images?.[0];
  const price = pricing.type === 'contact_builder' ? 0 : Number(pricing.starting_price ?? pricing.base_price);
  const selectedFacade = design.facades?.find((facade) => facade.id === facadeId);
  const availableFacades = design.facades?.filter((facade) => !variantId || !facade.variant_ids?.length || facade.variant_ids.includes(variantId)) ?? [];
  const displayedFacade = selectedFacade ?? (availableFacades.length === 1 ? availableFacades[0] : undefined);

  const submit = async (values: EnquiryValues) => {
    setSubmitting(true); setEnquiryError(null);
    try {
      if (!design.organization_id) throw new Error('The builder organisation is unavailable.');
      await submitBuilderEnquiry({ organization_id: design.organization_id, enquiry_type: enquiryType, home_design_id: design.id, variant_id: variantId || null, facade_id: facadeId || null, interior_option_ids: interiorOptionIds, inclusion_package_ids: inclusionPackageIds, name: values.seeker_name, email: values.seeker_email, mobile_number: values.seeker_phone || null, preferred_contact_method: values.preferred_contact_method, privacy_acknowledged: values.privacy_acknowledged, land_status: values.land_status || null, budget: values.budget || null, timeline: values.timeline || null, message: values.message, preferences: { interested_in: values.interested_in, other_interest: values.other_interest } });
      setSuccess('Your enquiry has been sent successfully.');
    } catch (reason) { setEnquiryError(reason instanceof Error ? reason.message : 'Unable to send enquiry. Please try again.'); } finally { setSubmitting(false); }
  };

  const runCompatibilityCheck = async () => {
    setCompatibilityLoading(true);
    try { setCompatibility(await checkLandCompatibility(design.id, { variant_id: variantId || undefined, lot_width: lotWidth ? Number(lotWidth) : undefined, lot_depth: lotDepth ? Number(lotDepth) : undefined, lot_area_sqm: lotArea ? Number(lotArea) : undefined })); }
    catch { setCompatibility({ status: 'unavailable', disclaimer: 'The preliminary check is unavailable. The builder must assess final suitability.' }); }
    finally { setCompatibilityLoading(false); }
  };

  const share = async () => {
    const data = { title: design.name, text: `Explore ${design.name} by ${design.organization?.name || 'this builder'}.`, url: window.location.href };
    track('home_design_share');
    if (navigator.share) await navigator.share(data); else await navigator.clipboard?.writeText(window.location.href);
  };
  const specEntries = useMemo(() => Object.entries(specs).filter(([, value]) => value !== null && value !== '' && typeof value !== 'object').slice(0, 8), [specs]);
  const toggleInterior = (optionId: string) => setInteriorOptionIds((current) => current.includes(optionId) ? current.filter((item) => item !== optionId) : [...current, optionId]);
  const track = (eventType: string, metadata: Record<string, unknown> = {}) => {
    if (design.organization_id) void trackBuilderAnalytics(design.organization_id, { event_type: eventType, home_design_id: design.id, metadata }).catch(() => undefined);
  };

  return (
    <main className="min-h-screen bg-[#F8F4EE] px-4 pb-16 pt-28 sm:px-[5%]"><div className="mx-auto max-w-6xl">
      <section className="grid gap-8 lg:grid-cols-[1.25fr_1fr]"><div className="overflow-hidden rounded-3xl bg-white shadow-sm"><SafeImage src={heroImage} fallback={ProjectPlaceholder} alt={design.name} className="h-[300px] w-full object-cover sm:h-[460px]" /></div><div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8"><p className="text-sm text-primary-light-brown">{design.organization?.name || 'Builder home design'} {design.reference ? `· ${design.reference}` : ''}</p><h1 className="mt-2 text-3xl font-medium text-primary-brown">{design.name}</h1><p className="mt-4 text-primary-light-brown">{design.description || design.short_description || 'A reusable home design from an Australian builder.'}</p><div className="mt-6 grid grid-cols-2 gap-3 text-sm text-primary-brown">{specEntries.map(([key, value]) => <div key={key} className="rounded-xl bg-[#F8F4EE] p-3"><span className="block text-xs capitalize text-primary-light-brown">{key.replace(/_/g, ' ')}</span><span className="font-medium">{String(value)}</span></div>)}</div><p className="mt-6 text-xl font-medium text-primary-brown">{price > 0 ? `From $${price.toLocaleString()} AUD` : 'Contact builder for pricing'}</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => { setEnquiryType('request_quotation'); setSuccess(null); setEnquiryError(null); setOpen(true); }} className="rounded-full bg-primary-brown px-6 py-3 text-sm font-medium text-white">Request a quotation</button><button type="button" onClick={() => { setEnquiryType('information_pack'); setSuccess(null); setEnquiryError(null); setOpen(true); }} className="rounded-full border border-primary-brown px-5 py-3 text-sm font-medium text-primary-brown">Request information pack</button><button type="button" onClick={() => void share()} className="rounded-full border border-primary-brown px-5 py-3 text-sm font-medium text-primary-brown">Share design</button></div></div></section>
      <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-xl font-medium text-primary-brown">Choose your preferences</h2>
        <p className="mt-1 text-sm text-primary-light-brown">These selections are optional and will be confirmed by the builder.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {(design.variants ?? []).length > 0 && <label className="text-sm text-primary-brown">Variant<select value={variantId} onChange={(event) => { setVariantId(event.target.value); if (event.target.value) track('variant_selected', { variant_id: event.target.value }); }} className="mt-1 w-full rounded-xl border border-[#EDE8E4] bg-[#F8F4EE] p-3"><option value="">Select a variant</option>{design.variants?.map((variant) => <option key={variant.id} value={variant.id}>{variant.name}</option>)}</select></label>}
          {availableFacades.length > 1 && <label className="text-sm text-primary-brown">Facade<select value={facadeId} onChange={(event) => { setFacadeId(event.target.value); if (event.target.value) track('facade_selected', { facade_id: event.target.value, variant_id: variantId || null }); }} className="mt-1 w-full rounded-xl border border-[#EDE8E4] bg-[#F8F4EE] p-3"><option value="">Use builder recommendation</option>{availableFacades.map((facade, index) => <option key={facade.id || index} value={facade.id}>{facade.name || `Facade ${index + 1}`}</option>)}</select></label>}
          {availableFacades.length === 1 && <div className="text-sm text-primary-brown"><span className="block">Facade</span><span className="mt-1 block rounded-xl border border-[#EDE8E4] bg-[#F8F4EE] p-3">{availableFacades[0].name || 'Builder standard facade'} <span className="text-xs text-primary-light-brown">(fixed)</span></span></div>}
        </div>
        {displayedFacade?.description && <p className="mt-4 rounded-xl bg-[#F8F4EE] p-3 text-sm text-primary-light-brown">{displayedFacade.description}</p>}
        {(design.interior_options ?? []).length > 0 && <div className="mt-5"><p className="text-sm font-medium text-primary-brown">Interior options</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{design.interior_options?.map((option, index) => { const optionId = option.id || `option-${index}`; return <label key={optionId} className="flex items-center gap-2 rounded-xl bg-[#F8F4EE] p-3 text-sm text-primary-brown"><input type="checkbox" disabled={!option.id} checked={Boolean(option.id && interiorOptionIds.includes(option.id))} onChange={() => { if (option.id) { toggleInterior(option.id); track('interior_option_selected', { interior_option_id: option.id }); } }} />{option.name}{option.additional_cost ? ` (+$${Number(option.additional_cost).toLocaleString()})` : ''}</label>; })}</div></div>}
        {(design.inclusion_packages ?? []).length > 0 && <div className="mt-5"><p className="text-sm font-medium text-primary-brown">Inclusion packages</p><div className="mt-2 grid gap-2 sm:grid-cols-2">{design.inclusion_packages?.map((pkg) => <label key={pkg.id} className="flex items-center gap-2 rounded-xl bg-[#F8F4EE] p-3 text-sm text-primary-brown"><input type="checkbox" checked={inclusionPackageIds.includes(pkg.id)} onChange={() => setInclusionPackageIds((current) => current.includes(pkg.id) ? current.filter((item) => item !== pkg.id) : [...current, pkg.id])} />{pkg.name}{pkg.price ? ` · $${Number(pkg.price).toLocaleString()}` : ''}</label>)}</div></div>}
      </section>
      <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">Check your land</h2><p className="mt-1 text-sm text-primary-light-brown">This is a preliminary check only. Final suitability must be confirmed by the builder.</p><div className="mt-4 grid gap-3 sm:grid-cols-3"><label className="text-sm text-primary-brown">Lot width (m)<input type="number" min="0" value={lotWidth} onChange={(event) => setLotWidth(event.target.value)} className="mt-1 w-full rounded-xl border border-[#EDE8E4] bg-[#F8F4EE] p-3" /></label><label className="text-sm text-primary-brown">Lot depth (m)<input type="number" min="0" value={lotDepth} onChange={(event) => setLotDepth(event.target.value)} className="mt-1 w-full rounded-xl border border-[#EDE8E4] bg-[#F8F4EE] p-3" /></label><label className="text-sm text-primary-brown">Lot area (sqm)<input type="number" min="0" value={lotArea} onChange={(event) => setLotArea(event.target.value)} className="mt-1 w-full rounded-xl border border-[#EDE8E4] bg-[#F8F4EE] p-3" /></label></div><button type="button" disabled={compatibilityLoading} onClick={runCompatibilityCheck} className="mt-4 rounded-full border border-primary-brown px-5 py-2.5 text-sm font-medium text-primary-brown">{compatibilityLoading ? 'Checking…' : 'Check compatibility'}</button>{compatibility && <p className={`mt-4 rounded-xl p-3 text-sm ${compatibility.status === 'potentially_compatible' ? 'bg-green-50 text-green-800' : compatibility.status === 'potentially_incompatible' ? 'bg-red-50 text-red-800' : 'bg-amber-50 text-amber-800'}`}><span className="font-medium">{compatibility.status.replaceAll('_', ' ')}</span><br />{compatibility.disclaimer}</p>}</section>
      {(images.length > 1 || videos.length > 0 || floorplans.length > 0 || variantFloorplans.length > 0 || (design.documents?.length ?? 0) > 0) && <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">Design media and documents</h2><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{images.slice(0, 8).map((item) => <SafeImage key={item.id} src={item.url} fallback={ProjectPlaceholder} alt={design.name} className="h-48 w-full rounded-2xl object-cover" />)}{videos.slice(0, 4).map((item) => <video key={item.id} controls preload="metadata" className="h-48 w-full rounded-2xl bg-black object-cover"><source src={item.url} /></video>)}{floorplans.slice(0, 4).map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" onClick={() => track('floorplan_view', { media_id: item.id })} className="flex h-48 items-center justify-center rounded-2xl border border-[#EDE8E4] bg-[#F8F4EE] text-sm font-medium text-primary-brown">Open floorplan</a>)}{variantFloorplans.map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" onClick={() => track('floorplan_view', { variant_id: selectedVariant?.id, floorplan_url: item.url })} className="flex h-48 items-center justify-center rounded-2xl border border-primary-brown bg-[#F8F4EE] text-sm font-medium text-primary-brown">Open selected variant floorplan</a>)}{design.documents?.map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" download onClick={() => track('brochure_download', { media_type: 'document', media_id: item.id })} className="flex min-h-20 items-center rounded-2xl border border-[#EDE8E4] bg-[#F8F4EE] px-4 text-sm font-medium text-primary-brown">Download {item.name || 'document'}</a>)}</div></section>}
      {(design.display_homes?.length ?? 0) > 0 && <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">Visit this design</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{design.display_homes?.map((item) => <Link key={item.id} to={`/display-home/${item.slug || item.id}`} className="rounded-2xl border border-[#EDE8E4] p-4 text-primary-brown hover:border-primary-brown"><strong>{item.name}</strong><span className="mt-1 block text-sm text-primary-light-brown">{[item.address, item.suburb, item.state, item.postcode].filter(Boolean).join(', ')}</span><span className="mt-3 inline-block text-sm underline">View display home</span></Link>)}</div></section>}
      {(design.house_land_packages?.length ?? 0) > 0 && <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">House &amp; land packages</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{design.house_land_packages?.map((item) => <Link key={item.id} to={`/house-land-package/${item.slug || item.id}`} className="rounded-2xl border border-[#EDE8E4] p-4 text-primary-brown hover:border-primary-brown"><strong>{item.name}</strong><span className="mt-1 block text-sm text-primary-light-brown">{item.pricing_status === 'contact_builder' ? 'Contact builder for pricing' : item.total_price ? `$${Number(item.total_price).toLocaleString()} AUD` : 'Pricing available on request'}</span><span className="mt-3 inline-block text-sm underline">View package</span></Link>)}</div></section>}
    </div><EnquiryModal open={open} builderFlow companyName={design.organization?.name} initialSubject={`${design.name} enquiry`} submitting={submitting} error={enquiryError} success={success} onClose={() => setOpen(false)} onSubmit={submit} /></main>
  );
};

export default HomeDesignDetail;
