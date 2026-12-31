import { useEffect, useState } from "react";
import { ModalShell } from "../../../../modules/apps/component/ModalShell";

import type { ServiceList, ServiceFormValues } from "../service_list.types";
import { deleteServiceMediaApi, fetchServiceCategoriesApi, type ServiceCategoryOption } from "../service_list.api";
import { ServiceAreaGeometryEditor } from "./ServiceAreaGeometryEditor";
import { serviceAreaGeometryFromSelections, type ServiceAreaGeometry } from "../serviceAreaGeometry";
import { fetchAdminDashboardSummary } from "../../dashboard/dashboard.api";
import { fetchCurrentOrganizationApi } from "../../organization/organization.api";
import { useAuth, useRoleAccess } from "../../../../modules/auth";
import { mediaAllowance } from "../../../../modules/subscription/mediaEntitlements";
import MarketingReelsSection from "../../../../components/marketing/MarketingReelsSection";
import { deleteMarketingReelApi } from "../../marketing/marketingReels.api";
import MediaAllowanceSummary from "../../../../components/marketing/MediaAllowanceSummary";
import AustralianServiceAreaSelect, { AUSTRALIAN_SERVICE_AREAS } from "../../../../components/forms/AustralianServiceAreaSelect";

// Compatibility alias for already hot-loaded development modules. New renders
// use AustralianServiceAreaSelect directly.
const SERVICE_AREA_OPTIONS = AUSTRALIAN_SERVICE_AREAS;

const normaliseCategory = (value?: string | null) => {
    if (!value) return "";
    return value.toLowerCase() === "landscappers" ? "Landscapers" : value;
};

type Props = {
    initialValues?: ServiceList | null;
    isSubmitting?: boolean;
    onClose: () => void;
    onSubmit: (values: ServiceFormValues) => void;
};

const ServiceModal = ({
    initialValues,
    isSubmitting,
    onClose,
    onSubmit,
}: Props) => {
    const { isSuperAdmin } = useRoleAccess();
    const { entitlements } = useAuth();
    const allowance = mediaAllowance(entitlements);
    const [images, setImages] = useState<File[]>([]);
    const [videos, setVideos] = useState<File[]>([]);
    const [marketingReels, setMarketingReels] = useState<File[]>([]);
    const [existingImages, setExistingImages] = useState(initialValues?.images ?? []);
    const [existingVideos, setExistingVideos] = useState(initialValues?.videos ?? []);
    const [existingReels, setExistingReels] = useState(initialValues?.shorts ?? []);
    const [serviceAreaEnabled, setServiceAreaEnabled] = useState(isSuperAdmin);
    const [categories, setCategories] = useState<ServiceCategoryOption[]>([]);
    const [organizationCategory, setOrganizationCategory] = useState<ServiceCategoryOption | null>(null);
    const [organizationCategoryLoading, setOrganizationCategoryLoading] = useState(!isSuperAdmin);
    const initialCategory = normaliseCategory(initialValues?.category ?? initialValues?.service_category?.name ?? initialValues?.name);
    const [form, setForm] = useState<ServiceFormValues>({
        service_category_id: initialValues?.service_category_id ?? initialValues?.service_category?.id ?? "",
        name: initialValues?.name ?? "",
        slug: initialValues?.slug ?? initialValues?.category ?? "",
        description: initialValues?.description ?? "",
        category: initialCategory,
        service_area: initialValues?.service_area ?? "",
        service_area_geometry: initialValues?.service_area_geometry ?? null,
        is_active: initialValues?.is_active ?? true,
    });

    useEffect(() => {
        setForm({
            service_category_id: initialValues?.service_category_id ?? initialValues?.service_category?.id ?? "",
            name: initialValues?.name ?? "",
            slug: initialValues?.slug ?? initialValues?.category ?? "",
            description: initialValues?.description ?? "",
            category: normaliseCategory(initialValues?.category ?? initialValues?.service_category?.name ?? initialValues?.name),
            service_area: initialValues?.service_area ?? "",
            service_area_geometry: initialValues?.service_area_geometry ?? null,
            is_active: initialValues?.is_active ?? true,
        });
        setImages([]);
        setVideos([]);
        setMarketingReels([]);
        setExistingImages(initialValues?.images ?? []);
        setExistingVideos(initialValues?.videos ?? []);
        setExistingReels(initialValues?.shorts ?? []);
    }, [initialValues]);

    useEffect(() => {
        if (isSuperAdmin) {
            setServiceAreaEnabled(true);
            return;
        }

        let active = true;
        void fetchAdminDashboardSummary()
            .then((summary) => {
                if (!active) return;
                setServiceAreaEnabled(Boolean(summary.capabilities?.service_areas));
            })
            .catch(() => {
                if (active) setServiceAreaEnabled(false);
            });

        return () => {
            active = false;
        };
    }, [isSuperAdmin]);

    useEffect(() => {
        if (isSuperAdmin) {
            setOrganizationCategory(null);
            setOrganizationCategoryLoading(false);
            return;
        }

        let active = true;
        void fetchCurrentOrganizationApi()
            .then((organization) => {
                if (!active) return;
                const category = organization?.service_category;
                setOrganizationCategoryLoading(false);
                if (category?.id) {
                    const lockedCategory: ServiceCategoryOption = {
                        id: category.id,
                        slug: category.slug,
                        label: category.label ?? category.name,
                        name: category.name,
                        is_active: category.is_active,
                    };
                    setOrganizationCategory(lockedCategory);
                    setForm((previous) => ({
                        ...previous,
                        service_category_id: lockedCategory.id,
                        name: lockedCategory.name,
                        category: lockedCategory.name,
                    }));
                }
            })
            .catch(() => {
                if (active) {
                    setOrganizationCategory(null);
                    setOrganizationCategoryLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, [isSuperAdmin]);

    useEffect(() => {
        let active = true;
        void fetchServiceCategoriesApi(!initialValues).then((response) => {
            if (!active) return;
            const currentId = initialValues?.service_category_id ?? initialValues?.service_category?.id;
            setCategories(response.categories.some((item) => item.id === currentId) || !currentId
                ? response.categories
                : [...response.categories, {
                    id: currentId,
                    slug: initialValues?.service_category?.slug ?? initialValues?.slug ?? "legacy",
                    label: initialValues?.service_category?.name ?? initialValues?.name ?? "Current category",
                    name: initialValues?.service_category?.name ?? initialValues?.name ?? "Current category",
                    is_active: false,
                }]);
            if (!currentId && initialValues) {
                const legacyValue = normaliseCategory(initialValues.category);
                const matched = response.categories.find((item) =>
                    item.name.toLowerCase() === legacyValue.toLowerCase()
                    || item.slug.toLowerCase() === String(initialValues.slug ?? "").toLowerCase()
                );
                if (matched) {
                    setForm((previous) => ({
                        ...previous,
                        service_category_id: matched.id,
                        category: matched.name,
                    }));
                }
            }
        }).catch(() => {
            if (active) setCategories([]);
        });
        return () => { active = false; };
    }, []);

    const handleImagesChange = (files: File[]) => {
        if (allowance.imagesConfigured && allowance.images !== null && existingImages.length + files.length > allowance.images) {
            setImages([]);
            window.alert(`Your ${allowance.planName} plan allows a maximum of ${allowance.images} images. Remove an image or upgrade your plan.`);
            return;
        }
        setImages(files);
    };

    const handleVideosChange = (files: File[]) => {
        if (files.length > 0 && !allowance.videoIncluded) {
            setVideos([]);
            window.alert("Video uploads are not included in your current plan.");
            return;
        }
        if (allowance.videosConfigured && allowance.videos !== null && existingVideos.length + files.length > allowance.videos) {
            setVideos([]);
            window.alert(`Your ${allowance.planName} plan allows a maximum of ${allowance.videos} videos. Remove a video or upgrade your plan.`);
            return;
        }
        setVideos(files);
    };

    return (
        <ModalShell
            title={initialValues ? "Edit Service" : "Add Service"}
            onClose={onClose}
            onSubmit={() =>
                onSubmit({
                    ...form,
                    service_category_id: isSuperAdmin ? form.service_category_id : organizationCategory?.id ?? form.service_category_id,
                    name: (isSuperAdmin ? form.category : organizationCategory?.name ?? form.category)?.trim() || "",
                    images,
                    videos,
                    marketing_reels: marketingReels,
                    category: (isSuperAdmin ? form.category : organizationCategory?.name ?? form.category)?.trim() || "",
                })
            }
            isSubmitting={isSubmitting}
            submitLabel={initialValues ? "Update Service" : "Create Service"}
            isValid={Boolean(form.category?.trim() && (isSuperAdmin ? form.service_category_id : organizationCategory?.id))}
        >
            <div className="fv-row mb-7">
                <label className="required form-label">Category</label>
                {isSuperAdmin ? (
                    <>
                        <select
                            className="form-control form-control-solid"
                            value={form.service_category_id}
                            onChange={(e) => {
                                const selected = categories.find((category) => category.id === e.target.value);
                                setForm((prev) => ({
                                    ...prev,
                                    service_category_id: e.target.value,
                                    name: selected?.name ?? "",
                                    category: selected?.name ?? "",
                                }));
                            }}
                        >
                            <option value="">Select a category</option>
                            {categories.map((category) => (
                                <option value={category.id} key={category.id}>{category.name}{category.is_active === false ? " (inactive)" : ""}</option>
                            ))}
                        </select>
                        <div className="form-text">Select the category that best describes this service.</div>
                    </>
                ) : (
                    organizationCategory ? <>
                        <input
                            className="form-control form-control-solid"
                            value={organizationCategory.name}
                            readOnly
                        />
                        <div className="form-text">This service is locked to your business category selected during onboarding.</div>
                    </> : organizationCategoryLoading ? <input className="form-control form-control-solid" value="Loading onboarding category…" readOnly disabled /> : <div className="alert alert-warning mb-0">Your professional category is not configured. Complete onboarding before adding or editing services.</div>
                )}
            </div>

            <div className="fv-row">
                <label className="form-label">Description</label>

                <textarea
                    rows={4}
                    className="form-control form-control-solid"
                    value={form.description}
                    onChange={(e) =>
                        setForm((prev) => ({
                            ...prev,
                            description: e.target.value,
                        }))
                    }
                />
            </div>

            <div className="fv-row mt-6">
                {serviceAreaEnabled ? <AustralianServiceAreaSelect value={form.service_area ?? ""} onChange={(value) => setForm((current) => ({
                    ...current,
                    service_area: value,
                    service_area_geometry: serviceAreaGeometryFromSelections(value),
                }))} /> : <><label className="form-label">Service Area</label><div className="form-text text-warning">Service area coverage is not included in your current plan.</div></>}
            </div>

            <MarketingReelsSection existing={existingReels} selected={marketingReels} limit={allowance.reels} included={allowance.reelsIncluded} onChange={setMarketingReels} onDelete={async (id) => { await deleteMarketingReelApi(id); setExistingReels((items) => items.filter((item) => item.id !== id)); }} />

            <div className="fv-row mt-6">
                <label className="form-label">Images</label>
                <MediaAllowanceSummary allowance={allowance} imageCount={existingImages.length + images.length} videoCount={existingVideos.length + videos.length} reelCount={existingReels.length + marketingReels.length} />
                {existingImages.length > 0 && (
                    <div className="d-flex flex-wrap gap-2 mb-3">
                        {existingImages.map((media) => (
                            <div className="border rounded p-2 position-relative" key={media.id ?? media.url}>
                                <img src={media.url} alt="Service" style={{ width: 96, height: 72, objectFit: "cover" }} />
                                {media.id && <button type="button" className="btn btn-sm btn-light-danger btn-icon position-absolute top-0 end-0 m-2" aria-label="Remove image" onClick={() => deleteServiceMediaApi(media.id!).then(() => setExistingImages((items) => items.filter((item) => item.id !== media.id)))}><span className="fw-bold fs-3" aria-hidden="true">×</span></button>}
                            </div>
                        ))}
                    </div>
                )}
                <input type="file" className="form-control" accept="image/*" multiple onChange={(event) => handleImagesChange(Array.from(event.target.files ?? []))} />
            </div>

            <div className="fv-row mt-6">
                <label className="form-label">Videos</label>
                {existingVideos.length > 0 && (
                    <div className="d-flex flex-column gap-1 mb-3">
                        {existingVideos.map((media) => (
                            <div key={media.id ?? media.url} className="d-flex align-items-center gap-2">
                                <a href={media.url} target="_blank" rel="noreferrer">Existing video</a>
                                {media.id && <button type="button" className="btn btn-sm btn-light-danger btn-icon" aria-label="Remove video" onClick={() => deleteServiceMediaApi(media.id!).then(() => setExistingVideos((items) => items.filter((item) => item.id !== media.id)))}><span className="fw-bold fs-3" aria-hidden="true">×</span></button>}
                            </div>
                        ))}
                    </div>
                )}
                <input type="file" className="form-control" accept="video/mp4,video/quicktime,video/x-msvideo,video/x-matroska" multiple onChange={(event) => handleVideosChange(Array.from(event.target.files ?? []))} />
            </div>

            <div className="fv-row mt-6">
                <label className="form-label">Service Area Coverage</label>
                {serviceAreaEnabled ? (
                    <ServiceAreaGeometryEditor
                        value={form.service_area_geometry ?? null}
                        addressHint={form.service_area ?? null}
                        onChange={(geometry: ServiceAreaGeometry | null) =>
                            setForm((prev) => ({
                                ...prev,
                                service_area_geometry: geometry,
                            }))
                        }
                    />
                ) : (
                    <div className="alert alert-light-warning mb-0">Upgrade your plan to add or change service coverage.</div>
                )}
            </div>

            <div className="fv-row mt-6">
                <label className="form-check form-switch form-check-custom form-check-solid">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={Boolean(form.is_active)}
                        onChange={(e) =>
                            setForm((prev) => ({
                                ...prev,
                                is_active: e.target.checked,
                            }))
                        }
                    />
                    <span className="form-check-label ms-3">Active</span>
                </label>
            </div>
        </ModalShell>
    );
};

export default ServiceModal;
