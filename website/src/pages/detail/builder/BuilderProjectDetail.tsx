import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, MapPin, Share } from "lucide-react";
import Breadcrumb from "../../../components/nav/Breadcrumb";
import { PropertyGallery } from "../property/components/PropertyGallery";
import { BriksyQuickView, PropertyAmenities, PropertyMap } from "../property/components/PropertyInfo";
import { DetailShorts, HostProfileCard, marketingReelsToItems } from "../shared";
import DetailSkeleton from "../../../components/skeletons/DetailSkeleton";
import { getBuilderProject, getBuilderProjects, submitBuilderEnquiry, type PublicBuilderProject } from "../../../api/seeker/organization.api";
import { SafeImage } from "../../../components/custom/SafeImage";
import { EnquiryModal, type EnquiryValues } from "../shared/EnquiryModal";

const readableStatus = (status: string) => status.replaceAll("_", " ");

function ProjectHeader({ project, location }: { project: PublicBuilderProject; location: string }) {
  return (
    <section className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary-brown px-3 py-1 text-xs font-medium capitalize text-white">{readableStatus(project.status)}</span>
          {project.project_type && <span className="rounded-full border border-[#EDE8E4] bg-white px-3 py-1 text-xs capitalize text-primary-brown">{project.project_type}</span>}
        </div>
        <h1 className="text-[2rem] font-medium leading-tight text-primary-brown sm:text-[2.25rem]">{project.name}</h1>
        {location && <p className="mt-3 flex items-center gap-2 text-sm text-primary-light-brown"><MapPin size={16} />{location}</p>}
      </div>
    </section>
  );
}

function ProjectBuilderCard({ project, onEnquiry }: { project: PublicBuilderProject; onEnquiry: () => void }) {
  const builder = project.organization;
  if (!builder) return null;
  return (
    <div className="sticky top-28 rounded-2xl border border-white-100 bg-white p-5 shadow-xs">
      <p className="text-sm text-primary-light-brown">Builder</p>
      <div className="mt-3 flex items-center gap-3">
        <SafeImage src={builder.logo_url || undefined} alt={builder.name} className="h-12 w-12 rounded-full border border-white-100 bg-[#F8F4EE] object-cover" />
        <p className="min-w-0 truncate text-lg font-medium text-primary-brown">{builder.name}</p>
      </div>
      <Link to={`/builder/${builder.slug || builder.id}`} className="mt-5 inline-flex h-10 items-center justify-center rounded-full bg-primary-brown px-5 text-sm font-medium text-white transition hover:opacity-90">View builder profile</Link>
      <button type="button" onClick={onEnquiry} className="mt-3 inline-flex h-10 w-full items-center justify-center rounded-full border border-[#EDE8E4] px-5 text-sm font-medium text-primary-brown transition hover:bg-[#F8F4EE]">Contact builder</button>
    </div>
  );
}

function RelatedProjects({ projects, currentId }: { projects: PublicBuilderProject[]; currentId: string }) {
  const items = projects.filter((item) => String(item.id) !== String(currentId));
  if (!items.length) return null;
  return (
    <section className="mt-14 border-t border-[#EBE5D9] pt-8">
      <div className="mb-5 flex items-center justify-between gap-4"><h2 className="text-[1.25rem] font-medium text-primary-brown">Similar Builder Projects</h2><Link to="/builders" className="hidden items-center gap-1 text-sm text-primary-light-brown sm:inline-flex">View all <ArrowRight size={15} /></Link></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.slice(0, 6).map((item) => {
          const image = item.images?.[0]?.url;
          const itemLocation = [item.location, item.state].filter(Boolean).join(", ");
          return <Link key={item.id} to={`/builder-project/${item.id}`} className="overflow-hidden rounded-2xl border border-white-100 bg-white transition hover:-translate-y-0.5 hover:shadow-sm"><div className="h-40 bg-[#bed6d7]">{image && <SafeImage src={image} alt={item.name} className="h-full w-full object-cover" />}</div><div className="p-4"><p className="text-xs capitalize text-primary-light-brown">{readableStatus(item.status)}</p><h3 className="mt-1 truncate text-base font-medium text-primary-brown">{item.name}</h3>{itemLocation && <p className="mt-2 truncate text-sm text-primary-light-brown">{itemLocation}</p>}</div></Link>;
        })}
      </div>
    </section>
  );
}

export default function BuilderProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<PublicBuilderProject | null>(null);
  const [relatedProjects, setRelatedProjects] = useState<PublicBuilderProject[]>([]);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [enquirySuccess, setEnquirySuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    getBuilderProject(id).then(async ({ data }) => {
      if (!active) return;
      setProject(data);
      if (data.organization?.id) {
        const projects = await getBuilderProjects(data.organization.id).catch(() => [] as PublicBuilderProject[]);
        if (active) setRelatedProjects(projects);
      }
    }).catch(() => { if (active) setError("This project was not found."); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (loading) return <DetailSkeleton gallery />;
  if (error || !project) return <p className="py-20 text-center text-primary-brown">{error || "This project is unavailable."}</p>;

  const media = [...(project.images ?? []).map((item) => ({ src: item.url, type: "image" as const })), ...(project.videos ?? []).map((item) => ({ src: item.url, type: "video" as const, videoSrc: item.url }))];
  const location = [project.location, project.state, project.postcode].filter(Boolean).join(", ");
  const builderHref = project.organization?.slug || project.organization?.id;
  const share = async () => {
    const data = { title: project.name, text: `View ${project.name} on Briksy`, url: window.location.href };
    if (navigator.share) await navigator.share(data).catch(() => undefined);
    else await navigator.clipboard?.writeText(window.location.href);
  };
  const submitEnquiry = async (values: EnquiryValues) => {
    if (!project.organization?.id) return;
    setEnquirySubmitting(true);
    setEnquiryError(null);
    try {
      await submitBuilderEnquiry({
        organization_id: project.organization.id,
        enquiry_type: "general_builder",
        name: values.seeker_name,
        email: values.seeker_email,
        mobile_number: values.seeker_phone || null,
        preferred_contact_method: values.preferred_contact_method,
        privacy_acknowledged: values.privacy_acknowledged,
        message: values.message,
        is_urgent: values.is_urgent,
        preferences: { project_id: project.id, project_name: project.name, interested_in: values.interested_in, other_interest: values.other_interest },
      });
      setEnquirySuccess("Your enquiry has been sent to the builder.");
    } catch (reason: any) {
      setEnquiryError(reason?.response?.data?.message || "Unable to send your enquiry. Please try again.");
    } finally {
      setEnquirySubmitting(false);
    }
  };
  const quickViewItems = [
    project.project_type ? { title: "Project type", description: project.project_type } : null,
    project.status ? { title: "Project status", description: readableStatus(project.status) } : null,
    project.organization?.name ? { title: "Builder", description: project.organization.name } : null,
    location ? { title: "Location", description: location } : null,
  ].filter(Boolean) as { title: string; description: string }[];

  return (
    <div className="min-h-screen bg-[#F8F4EE] pb-10 font-helvetica text-primary-brown md:mt-20">
      <main className="mx-auto w-full max-w-[1920px] px-4 py-4 sm:px-8 md:py-6 lg:px-20">
        <div className="flex items-center justify-between gap-4"><Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Builder", href: builderHref ? `/builder/${builderHref}` : "/builders" }, { label: project.name }]} /><button type="button" onClick={share} className="hidden items-center gap-2 text-sm text-primary-brown sm:inline-flex"><Share size={16} /> Share</button></div>
        <div className="mt-6"><PropertyGallery images={media} /></div>
        <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-x-12">
          <div className="flex min-w-0 flex-col gap-8">
            <ProjectHeader project={project} location={location} />
            {!!quickViewItems.length && <BriksyQuickView items={quickViewItems} />}
            {project.description?.trim() && <section><h2 className="text-[1.25rem] font-medium">About this project</h2><p className="mt-3 whitespace-pre-line text-sm leading-7 text-primary-brown/90">{project.description}</p></section>}
            {!!project.features?.length && <PropertyAmenities title="Project features" amenities={project.features.map((name) => ({ name }))} />}
            {location && <PropertyMap mapSrc={`https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`} address={location} nearby={false} showNearby={false} />}
            {!!project.shorts?.length && <DetailShorts reels={marketingReelsToItems(project.shorts)} />}
            {project.creator && <section className="border-t border-[#EBE5D9] pt-8"><h2 className="mb-4 text-[1.25rem] font-medium">Project contact</h2><HostProfileCard host={project.creator} role="Builder contact" avatar={project.organization?.logo_url} organizationName={project.organization?.name} /></section>}
            <RelatedProjects projects={relatedProjects} currentId={project.id} />
          </div>
          <aside className="w-full lg:w-[360px]"><ProjectBuilderCard project={project} onEnquiry={() => { setEnquiryError(null); setEnquirySuccess(null); setIsEnquiryOpen(true); }} /></aside>
        </div>
      </main>
      {project.organization?.name && <EnquiryModal open={isEnquiryOpen} title={`Enquire about ${project.name}`} companyName={project.organization.name} initialSubject={`Project enquiry: ${project.name}`} builderFlow submitting={enquirySubmitting} error={enquiryError} success={enquirySuccess} onClose={() => setIsEnquiryOpen(false)} onSubmit={submitEnquiry} />}
    </div>
  );
}
