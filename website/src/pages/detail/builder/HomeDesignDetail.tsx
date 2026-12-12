import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getHomeDesign, submitBuilderEnquiry, trackBuilderAnalytics, type PublicHomeDesign } from '../../../api/seeker/organization.api';
import { EnquiryModal, type EnquiryValues } from '../shared/EnquiryModal';
import { SafeImage } from '../../../components/custom/SafeImage';
import ProjectPlaceholder from '../../../assets/place holder/builderbg.svg';
import { useSeoMeta } from '../../../utils/seo';

const HomeDesignDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [design, setDesign] = useState<PublicHomeDesign | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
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

  const specs = { ...(design.specifications ?? {}) };
  const pricing = { ...(design.pricing ?? {}) };
  const images = design.media?.filter((item) => item.type === 'image') ?? [];
  const videos = design.media?.filter((item) => item.type === 'video') ?? [];
  const floorplans = design.media?.filter((item) => item.type === 'floorplan') ?? [];
  const heroImage = design.media?.find((item) => item.type === 'image' && item.is_primary)?.url || images[0]?.url || design.facades?.[0]?.images?.[0];
  const price = pricing.type === 'contact_builder' ? 0 : Number(pricing.starting_price ?? pricing.base_price);
  const selectedFacade = design.facades?.find((facade) => facade.id === facadeId);
  const availableFacades = design.facades?.filter((facade) => !variantId || !facade.variant_ids?.length || facade.variant_ids.includes(variantId)) ?? [];
  const displayedFacade = selectedFacade ?? (availableFacades.length === 1 ? availableFacades[0] : undefined);

  const submit = async (values: EnquiryValues) => {
    setSubmitting(true); setEnquiryError(null);
    try {
      if (!design.organization_id) throw new Error('The builder organisation is unavailable.');
      await submitBuilderEnquiry({ organization_id: design.organization_id, enquiry_type: enquiryType, home_design_id: design.id, variant_id: null, facade_id: null, interior_option_ids: [], inclusion_package_ids: [], name: values.seeker_name, email: values.seeker_email, mobile_number: values.seeker_phone || null, preferred_contact_method: values.preferred_contact_method, privacy_acknowledged: values.privacy_acknowledged, land_status: values.land_status || null, budget: values.budget || null, timeline: values.timeline || null, message: values.message, preferences: { interested_in: values.interested_in, other_interest: values.other_interest } });
      setSuccess('Your enquiry has been sent successfully.');
    } catch (reason) { setEnquiryError(reason instanceof Error ? reason.message : 'Unable to send enquiry. Please try again.'); } finally { setSubmitting(false); }
  };

  const share = async () => {
    const data = { title: design.name, text: `Explore ${design.name} by ${design.organization?.name || 'this builder'}.`, url: window.location.href };
    track('home_design_share');
    if (navigator.share) await navigator.share(data); else await navigator.clipboard?.writeText(window.location.href);
  };
  // This is intentionally a derived value rather than a hook: the component
  // renders loading/error states before a design is available.
  const specEntries = Object.entries(specs)
    .filter(([, value]) => value !== null && value !== '' && typeof value !== 'object')
    .slice(0, 8);
  const track = (eventType: string, metadata: Record<string, unknown> = {}) => {
    if (design.organization_id) void trackBuilderAnalytics(design.organization_id, { event_type: eventType, home_design_id: design.id, metadata }).catch(() => undefined);
  };

  return (
    <main className="min-h-screen bg-[#F8F4EE] px-4 pb-16 pt-28 sm:px-[5%]"><div className="mx-auto max-w-6xl">
      <section className="grid gap-8 lg:grid-cols-[1.25fr_1fr]"><div className="overflow-hidden rounded-3xl bg-white shadow-sm"><SafeImage src={heroImage} fallback={ProjectPlaceholder} alt={design.name} className="h-[300px] w-full object-cover sm:h-[460px]" /></div><div className="rounded-3xl bg-white p-6 shadow-sm sm:p-8"><p className="text-sm text-primary-light-brown">{design.organization?.name || 'Builder home design'} {design.reference ? `· ${design.reference}` : ''}</p><h1 className="mt-2 text-3xl font-medium text-primary-brown">{design.name}</h1><p className="mt-4 text-primary-light-brown">{design.description || design.short_description || 'A reusable home design from an Australian builder.'}</p><div className="mt-6 grid grid-cols-2 gap-3 text-sm text-primary-brown">{specEntries.map(([key, value]) => <div key={key} className="rounded-xl bg-[#F8F4EE] p-3"><span className="block text-xs capitalize text-primary-light-brown">{key.replace(/_/g, ' ')}</span><span className="font-medium">{String(value)}</span></div>)}</div><p className="mt-6 text-xl font-medium text-primary-brown">{price > 0 ? `From $${price.toLocaleString()} AUD` : 'Contact builder for pricing'}</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => { setEnquiryType('request_quotation'); setSuccess(null); setEnquiryError(null); setOpen(true); }} className="rounded-full bg-primary-brown px-6 py-3 text-sm font-medium text-white">Request a quotation</button><button type="button" onClick={() => { setEnquiryType('information_pack'); setSuccess(null); setEnquiryError(null); setOpen(true); }} className="rounded-full border border-primary-brown px-5 py-3 text-sm font-medium text-primary-brown">Request information pack</button><button type="button" onClick={() => void share()} className="rounded-full border border-primary-brown px-5 py-3 text-sm font-medium text-primary-brown">Share design</button></div></div></section>
      {(images.length > 1 || videos.length > 0 || floorplans.length > 0 || (design.documents?.length ?? 0) > 0) && <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">Design media and documents</h2><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{images.slice(0, 8).map((item) => <SafeImage key={item.id} src={item.url} fallback={ProjectPlaceholder} alt={design.name} className="h-48 w-full rounded-2xl object-cover" />)}{videos.slice(0, 4).map((item) => <video key={item.id} controls preload="metadata" className="h-48 w-full rounded-2xl bg-black object-cover"><source src={item.url} /></video>)}{floorplans.slice(0, 4).map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" onClick={() => track('floorplan_view', { media_id: item.id })} className="flex h-48 items-center justify-center rounded-2xl border border-[#EDE8E4] bg-[#F8F4EE] text-sm font-medium text-primary-brown">Open floorplan</a>)}{design.documents?.map((item) => <a key={item.id} href={item.url} target="_blank" rel="noreferrer" download onClick={() => track('brochure_download', { media_type: 'document', media_id: item.id })} className="flex min-h-20 items-center rounded-2xl border border-[#EDE8E4] bg-[#F8F4EE] px-4 text-sm font-medium text-primary-brown">Download {item.name || 'document'}</a>)}</div></section>}
      {(design.display_homes?.length ?? 0) > 0 && <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">Visit this design</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{design.display_homes?.map((item) => <Link key={item.id} to={`/display-home/${item.slug || item.id}`} className="rounded-2xl border border-[#EDE8E4] p-4 text-primary-brown hover:border-primary-brown"><strong>{item.name}</strong><span className="mt-1 block text-sm text-primary-light-brown">{[item.address, item.suburb, item.state, item.postcode].filter(Boolean).join(', ')}</span><span className="mt-3 inline-block text-sm underline">View display home</span></Link>)}</div></section>}
      {(design.house_land_packages?.length ?? 0) > 0 && <section className="mt-10 rounded-3xl bg-white p-6 shadow-sm sm:p-8"><h2 className="text-xl font-medium text-primary-brown">House &amp; land packages</h2><div className="mt-4 grid gap-3 sm:grid-cols-2">{design.house_land_packages?.map((item) => <Link key={item.id} to={`/house-land-package/${item.slug || item.id}`} className="rounded-2xl border border-[#EDE8E4] p-4 text-primary-brown hover:border-primary-brown"><strong>{item.name}</strong><span className="mt-1 block text-sm text-primary-light-brown">{item.pricing_status === 'contact_builder' ? 'Contact builder for pricing' : item.total_price ? `$${Number(item.total_price).toLocaleString()} AUD` : 'Pricing available on request'}</span><span className="mt-3 inline-block text-sm underline">View package</span></Link>)}</div></section>}
    </div><EnquiryModal open={open} builderFlow companyName={design.organization?.name} initialSubject={`${design.name} enquiry`} submitting={submitting} error={enquiryError} success={success} onClose={() => setOpen(false)} onSubmit={submit} /></main>
  );
};

export default HomeDesignDetail;
