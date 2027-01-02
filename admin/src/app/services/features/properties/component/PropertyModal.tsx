import { useEffect, useMemo, useState } from "react";
import { ModalShell, ModalSection } from "../../../../modules/apps/component/ModalShell";
import { BriksyDatePicker } from "../../../../modules/apps/component/BriksyDatePicker";
import type { Property, PropertyFormValues, PropertyImage, PropertyVideo } from "../property.types";
import { LocationAutocomplete, type LocationSelection } from "../../maps/LocationAutocomplete";
import { LocationMapPreview } from "../../maps/LocationMapPreview";
import { useAuth, useRoleAccess } from "../../../../modules/auth";
import { mediaAllowance } from "../../../../modules/subscription/mediaEntitlements";
import { deletePropertyMediaApi, fetchPropertyFeaturesApi, fetchPropertyTypesApi, type PropertyTypeOption } from "../property.api";
import { fetchOrganizationApi, fetchOrganizationByIdApi } from "../../organization/organization.api";
import { mapOrganization } from "../../organization/organization.mapper";
import type { Organization } from "../../organization/organization.types";
import type { PropertyFeatureGroup } from "../property.types";
import MarketingReelsSection from "../../../../components/marketing/MarketingReelsSection";
import { deleteMarketingReelApi } from "../../marketing/marketingReels.api";
import { formatPropertyAddress } from "../propertyAddress";
import { AustralianStateSelect } from "../../../../components/forms/AustralianStateSelect";
import { normalizeAustralianState } from "../../../../utils/australianState";
import MediaAllowanceSummary from "../../../../components/marketing/MediaAllowanceSummary";

type Props = {
    initialValues?: Property | null;
    isSubmitting?: boolean;
    onClose: () => void;
    onSubmit: (values: PropertyFormValues) => void;
};

type FeatureSelection = PropertyFeatureGroup["features"][number] | string;

const countInputValue = (value?: string | null) => value === "studio" ? "0" : (value ?? "").replace("_plus", "");
type MeasurementField = "bedroom_option" | "bathroom_option" | "car_space_option" | "land_area_sqm" | "floor_area_sqm" | "carpet_area";
const measurementFields: Array<[MeasurementField, string, string]> = [
    ["bedroom_option", "Bedrooms", "0"],
    ["bathroom_option", "Bathrooms", "0"],
    ["car_space_option", "Car spaces", "0"],
    ["land_area_sqm", "Land area (sqm)", "0.01"],
    ["floor_area_sqm", "Building / floor area (sqm)", "0.01"],
    ["carpet_area", "Internal / carpet area (sqm)", "0.01"],
];

const featureSelectionKey = (feature: FeatureSelection) =>
    typeof feature === "string" ? feature : String(feature.id ?? feature.slug ?? "");

const featureSelectionKeys = (features?: FeatureSelection[]) =>
    (features ?? []).map(featureSelectionKey).filter(Boolean);

const PropertyModal = ({
    initialValues,
    isSubmitting,
    onClose,
    onSubmit,
}: Props) => {
    const MAX_VIDEO_SIZE = 1024 * 1024 * 1024;
    const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/x-msvideo", "video/x-matroska", "video/webm"]);
    const { isSuperAdmin } = useRoleAccess();
    const { entitlements } = useAuth();
    const allowance = mediaAllowance(entitlements);
    const [organizations, setOrganizations] = useState<Organization[]>([]);
    const [organizationSearch, setOrganizationSearch] = useState("");
    const [organizationsLoading, setOrganizationsLoading] = useState(false);
    const [organizationsError, setOrganizationsError] = useState<string | null>(null);
    const [featureGroups, setFeatureGroups] = useState<PropertyFeatureGroup[]>([]);
    const [propertyTypes, setPropertyTypes] = useState<PropertyTypeOption[]>([]);
    const [propertyCategory, setPropertyCategory] = useState<"residential" | "commercial">(
        (initialValues?.property_category ?? initialValues?.property_type?.category) === "commercial" ? "commercial" : "residential",
    );
    const [featuresLoading, setFeaturesLoading] = useState(true);
    const [form, setForm] = useState<PropertyFormValues>({
        title: initialValues?.title ?? "",
        organization_id: initialValues?.organization?.id ?? "",
        description: initialValues?.description ?? "",
        status: initialValues?.status ?? "Draft",
        listing_purpose: initialValues?.listing_purpose ?? "SELL",
        transaction_status: initialValues?.transaction_status ?? undefined,
        is_auction: initialValues?.is_auction ?? false,
        auction_date: initialValues?.auction_date ?? "",
        auction_time: initialValues?.auction_time ?? "",
        auction_venue: initialValues?.auction_venue ?? "",
        auctioneer: initialValues?.auctioneer ?? "",
        auction_contact: initialValues?.auction_contact ?? "",
        auction_description: initialValues?.auction_description ?? "",
        price: initialValues?.price ?? "",
        pricing_type: initialValues?.pricing_type ?? "fixed",
        price_min: initialValues?.price_min ?? "",
        price_max: initialValues?.price_max ?? "",
        land_area_sqm: initialValues?.land_area_sqm ?? "",
        land_area_unit: initialValues?.land_area_unit ?? "sqm",
        floor_area_sqm: initialValues?.floor_area_sqm ?? "",
        floor_area_unit: initialValues?.floor_area_unit ?? "sqm",
        carpet_area: initialValues?.carpet_area ?? "",
        carpet_area_unit: initialValues?.carpet_area_unit ?? "sqm",
        bedroom_option: countInputValue(initialValues?.bedroom_option),
        bathroom_option: countInputValue(initialValues?.bathroom_option),
        car_space_option: countInputValue(initialValues?.car_space_option),
        address: initialValues?.address ?? "",
        address_line_1: initialValues?.address_line_1 ?? initialValues?.address ?? "",
        address_line_2: initialValues?.address_line_2 ?? "",
        full_address: initialValues?.full_address ?? initialValues?.address ?? "",
        formatted_address: initialValues?.formatted_address ?? initialValues?.full_address ?? "",
        place_id: initialValues?.place_id ?? "",
        latitude: initialValues?.latitude ?? "",
        longitude: initialValues?.longitude ?? "",
        suburb: initialValues?.suburb ?? "",
            state: normalizeAustralianState(initialValues?.state),
        postcode: initialValues?.postcode ?? "",
        country: initialValues?.country ?? "Australia",
        property_type_id: initialValues?.property_type_id ?? "",
        location_verified: initialValues?.location_verified ?? false,
        features: featureSelectionKeys(initialValues?.features),
        feature_values: Object.fromEntries((initialValues?.features ?? []).filter((feature) => feature.value_type === "number" && feature.quantity !== null && feature.quantity !== undefined).map((feature) => [feature.id, feature.quantity as number])),
        images: [],
        videos: [],
    });

    const [images, setImages] = useState<File[]>([]);
    const [videos, setVideos] = useState<File[]>([]);
    const [marketingReels, setMarketingReels] = useState<File[]>([]);
    const [marketingReelThumbnails, setMarketingReelThumbnails] = useState<Array<File | null>>([]);
    const [existingImages, setExistingImages] = useState<PropertyImage[]>(initialValues?.images ?? []);
    const [existingVideos, setExistingVideos] = useState<PropertyVideo[]>(initialValues?.videos ?? []);
    const [existingReels, setExistingReels] = useState<PropertyVideo[]>(initialValues?.shorts ?? []);
    const [existingFloorplan, setExistingFloorplan] = useState<PropertyImage | null>(initialValues?.floorplan ?? null);
    const [floorplan, setFloorplan] = useState<File | null>(null);
    const [deletingImageIds, setDeletingImageIds] = useState<string[]>([]);

    const [imagePreviews, setImagePreviews] = useState<string[]>([]);
    const [videoPreviews, setVideoPreviews] = useState<string[]>([]);
    const [mediaError, setMediaError] = useState<string | null>(null);
    const [locationMapError, setLocationMapError] = useState<string | null>(null);

    const selectedPropertyType = useMemo(
        () => propertyTypes.find((type) => type.id === form.property_type_id),
        [form.property_type_id, propertyTypes],
    );
    const applicableMeasurements = useMemo(() => {
        const configured = selectedPropertyType?.capabilities?.measurements;
        if (configured?.length) return new Set(configured);
        if (propertyCategory === "commercial") return new Set<MeasurementField>(["car_space_option", "land_area_sqm", "floor_area_sqm"]);
        if (selectedPropertyType?.slug === "land") return new Set<MeasurementField>(["land_area_sqm"]);
        if (selectedPropertyType?.slug === "apartment-unit") return new Set<MeasurementField>(["bedroom_option", "bathroom_option", "car_space_option", "floor_area_sqm"]);
        return new Set<MeasurementField>(measurementFields.map(([field]) => field));
    }, [propertyCategory, selectedPropertyType]);
    const generatedTitle = useMemo(() => formatPropertyAddress(form), [form]);

    const handleMediaChange = (files: File[]) => {
        const invalidVideo = files.find((file) => file.type.startsWith("video/") && (!ALLOWED_VIDEO_TYPES.has(file.type) || file.size > MAX_VIDEO_SIZE));
        if (invalidVideo) {
            setMediaError(`${invalidVideo.name} must be an MP4, MOV, AVI, MKV, or WebM video smaller than 1 GB.`);
            return;
        }
        const nextImages = files.filter((file) => file.type.startsWith("image/"));
        const nextVideos = files.filter((file) => file.type.startsWith("video/"));
        if (nextImages.length > 0 && !allowance.imagesIncluded) {
            setMediaError("Image uploads are not included in your current plan.");
            return;
        }
        if (allowance.imagesConfigured && allowance.images !== null && existingImages.length + images.length + nextImages.length > allowance.images) {
            setMediaError(`Your ${allowance.planName} plan allows a maximum of ${allowance.images} images. Remove an image or upgrade your plan.`);
            return;
        }
        if (nextVideos.length > 0 && !allowance.videoIncluded) {
            setMediaError("Video uploads are not included in your current plan.");
            return;
        }
        if (allowance.videosConfigured && allowance.videos !== null && existingVideos.length + videos.length + nextVideos.length > allowance.videos) {
            setMediaError(`Your ${allowance.planName} plan allows a maximum of ${allowance.videos} videos. Remove a video or upgrade your plan.`);
            return;
        }
        setMediaError(null);
        setImages((current) => [...current, ...nextImages]);
        setVideos((current) => [...current, ...nextVideos]);
    };

    const removeSelectedImage = (index: number) => {
        setImages((current) => current.filter((_, itemIndex) => itemIndex !== index));
    };

    const removeSelectedVideo = (index: number) => {
        setVideos((current) => current.filter((_, itemIndex) => itemIndex !== index));
    };

    useEffect(() => {
        let active = true;
        setFeaturesLoading(true);
        void fetchPropertyFeaturesApi()
            .then((groups) => { if (active) setFeatureGroups(groups); })
            .catch(() => { if (active) setFeatureGroups([]); })
            .finally(() => { if (active) setFeaturesLoading(false); });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        let active = true;
        void fetchPropertyTypesApi()
            .then((types) => { if (active) setPropertyTypes(types); })
            .catch(() => { if (active) setPropertyTypes([]); });
        return () => { active = false; };
    }, []);

    useEffect(() => {
        if (!initialValues) {
            setForm({
                title: "",
                organization_id: "",
                description: "",
                status: "Draft",
                listing_purpose: "SELL",
                transaction_status: undefined,
                is_auction: false,
                auction_date: "",
                auction_time: "",
                auction_venue: "",
                auctioneer: "",
                auction_contact: "",
                auction_description: "",
                price: "",
                pricing_type: "fixed",
                price_min: "",
                price_max: "",
                land_area_sqm: "",
                land_area_unit: "sqm",
                floor_area_sqm: "",
                floor_area_unit: "sqm",
                carpet_area: "",
                carpet_area_unit: "sqm",
                bedroom_option: "",
                bathroom_option: "",
                car_space_option: "",
                address: "",
                address_line_1: "",
                address_line_2: "",
                full_address: "",
                formatted_address: "",
                place_id: "",
                latitude: "",
                longitude: "",
                suburb: "",
                state: "",
                postcode: "",
                country: "Australia",
                property_type_id: "",
                location_verified: false,
                features: [],
                feature_values: {},
                images: [],
                videos: [],
        marketing_reels: [],
            });
            setImages([]);
            setVideos([]);
            setMarketingReels([]);
            setMarketingReelThumbnails([]);
            setExistingImages([]);
            setExistingVideos([]);
            setExistingReels([]);
            setExistingFloorplan(null);
            setFloorplan(null);
            setPropertyCategory("residential");
            return;
        }

        setForm({
            title: initialValues.title ?? "",
            organization_id: initialValues.organization?.id ?? "",
            description: initialValues.description ?? "",
            status: initialValues.status ?? "Draft",
            listing_purpose: initialValues.listing_purpose ?? "SELL",
            transaction_status: initialValues.transaction_status ?? undefined,
            is_auction: initialValues.is_auction ?? false,
            auction_date: initialValues.auction_date ?? "",
            auction_time: initialValues.auction_time ?? "",
            auction_venue: initialValues.auction_venue ?? "",
            auctioneer: initialValues.auctioneer ?? "",
            auction_contact: initialValues.auction_contact ?? "",
            auction_description: initialValues.auction_description ?? "",
            price: initialValues.price ?? "",
            pricing_type: initialValues.pricing_type ?? "fixed",
            price_min: initialValues.price_min ?? "",
            price_max: initialValues.price_max ?? "",
            land_area_sqm: initialValues.land_area_sqm ?? "",
            land_area_unit: initialValues.land_area_unit ?? "sqm",
            floor_area_sqm: initialValues.floor_area_sqm ?? "",
            floor_area_unit: initialValues.floor_area_unit ?? "sqm",
            carpet_area: initialValues.carpet_area ?? "",
            carpet_area_unit: initialValues.carpet_area_unit ?? "sqm",
            bedroom_option: countInputValue(initialValues.bedroom_option),
            bathroom_option: countInputValue(initialValues.bathroom_option),
            car_space_option: countInputValue(initialValues.car_space_option),
            address: initialValues.address ?? "",
            address_line_1: initialValues.address_line_1 ?? initialValues.address ?? "",
            address_line_2: initialValues.address_line_2 ?? "",
            full_address: initialValues.full_address ?? initialValues.address ?? "",
            formatted_address: initialValues.formatted_address ?? initialValues.full_address ?? "",
            place_id: initialValues.place_id ?? "",
            latitude: initialValues.latitude ?? "",
            longitude: initialValues.longitude ?? "",
            suburb: initialValues.suburb ?? "",
            state: normalizeAustralianState(initialValues.state),
            postcode: initialValues.postcode ?? "",
            country: initialValues.country ?? "Australia",
            property_type_id: initialValues.property_type_id ?? "",
            location_verified: initialValues.location_verified ?? false,
            features: featureSelectionKeys(initialValues.features),
            feature_values: Object.fromEntries((initialValues.features ?? []).filter((feature) => feature.value_type === "number" && feature.quantity !== null && feature.quantity !== undefined).map((feature) => [feature.id, feature.quantity as number])),
            images: [],
            videos: [],
        });
        setImages([]);
        setVideos([]);
        setMarketingReels([]);
        setMarketingReelThumbnails([]);
        setExistingImages(initialValues.images ?? []);
        setExistingVideos(initialValues.videos ?? []);
        setExistingReels(initialValues.shorts ?? []);
        setExistingFloorplan(initialValues.floorplan ?? null);
        setFloorplan(null);
        setPropertyCategory(
            (initialValues.property_category ?? initialValues.property_type?.category) === "commercial" ? "commercial" : "residential",
        );
    }, [initialValues]);

    useEffect(() => {
        if (!initialValues?.features?.length || !featureGroups.length) return;

        const availableFeatures = featureGroups.flatMap((group) => group.features);
        const normalizedIds = featureSelectionKeys(initialValues.features).map((key) =>
            String(availableFeatures.find((feature) => String(feature.id) === key || feature.slug === key)?.id ?? key),
        );

        setForm((prev) => ({ ...prev, features: normalizedIds }));
    }, [featureGroups, initialValues]);

    useEffect(() => {
        const urls = images.map((file) => URL.createObjectURL(file));

        setImagePreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [images]);

    useEffect(() => {
        const urls = videos.map((file) => URL.createObjectURL(file));

        setVideoPreviews(urls);

        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [videos]);

    useEffect(() => {
        if (!isSuperAdmin) return;

        let active = true;
        setOrganizationsLoading(true);
        setOrganizationsError(null);
        const timer = window.setTimeout(() => {
            void fetchOrganizationApi({ page: 1, per_page: 25, search: organizationSearch || undefined })
                .then((result) => {
                    if (!active) return;
                    const next: Organization[] = result.data.map(mapOrganization);
                    setOrganizations((current) => {
                        const selected = current.find((item) => item.id === form.organization_id);
                        return selected && !next.some((item) => item.id === selected.id) ? [selected, ...next] : next;
                    });
                })
                .catch(() => { if (active) setOrganizationsError("Unable to load organizations."); })
                .finally(() => { if (active) setOrganizationsLoading(false); });
        }, 250);

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [isSuperAdmin, organizationSearch, form.organization_id]);

    useEffect(() => {
        if (!isSuperAdmin || !form.organization_id || organizations.some((item) => item.id === form.organization_id)) return;

        let active = true;
        void fetchOrganizationByIdApi(form.organization_id)
            .then((item) => {
                if (active && item) setOrganizations((current) => [mapOrganization(item), ...current]);
            })
            .catch(() => undefined);

        return () => { active = false; };
    }, [isSuperAdmin, form.organization_id, organizations]);

    const handleSubmit = () => {
        const applicableForm = { ...form };
        (['bedroom_option', 'bathroom_option', 'car_space_option', 'land_area_sqm', 'floor_area_sqm', 'carpet_area'] as MeasurementField[]).forEach((field) => {
            if (!applicableMeasurements.has(field)) applicableForm[field] = undefined;
        });
        return onSubmit({
            ...applicableForm,
            title: generatedTitle,
            address: applicableForm.address || applicableForm.address_line_1 || applicableForm.full_address,
            address_line_1: applicableForm.address_line_1 || applicableForm.address || applicableForm.full_address,
            full_address: applicableForm.full_address || applicableForm.address || applicableForm.address_line_1,
            formatted_address: applicableForm.formatted_address || applicableForm.full_address || applicableForm.address,
            country: applicableForm.country || "Australia",
            land_area_unit: "sqm",
            floor_area_unit: "sqm",
            carpet_area_unit: "sqm",
            listing_purpose: propertyCategory === "commercial" || !!form.transaction_status
                ? (["LEASE", "LEASED"].includes(form.transaction_status ?? "") ? "RENT" : "SELL")
                : form.listing_purpose,
            transaction_status: applicableForm.transaction_status,
            // Only a new property enters the initial review queue. Editing an
            // existing property must preserve its current publication state.
            status: isSuperAdmin || initialValues ? form.status : "Pending Review",
            // Location verification is controlled by the dedicated review
            // endpoint and is intentionally not part of CRUD payloads.
            location_verified: undefined,
            images,
            videos,
            marketing_reels: marketingReels,
            marketing_reel_thumbnails: marketingReelThumbnails,
            floorplan: floorplan ?? undefined,
        });
    };

    const handleLocationSelect = (selection: LocationSelection) => {
        setForm((prev) => ({
            ...prev,
            address: selection.address ?? prev.address,
            address_line_1: selection.address_line_1 ?? selection.address ?? prev.address_line_1,
            address_line_2: selection.address_line_2 ?? prev.address_line_2,
            full_address: selection.full_address ?? selection.formatted_address ?? prev.full_address,
            formatted_address: selection.formatted_address ?? prev.formatted_address,
            place_id: selection.place_id ?? prev.place_id,
            latitude: selection.latitude ?? prev.latitude,
            longitude: selection.longitude ?? prev.longitude,
            suburb: selection.suburb ?? prev.suburb,
            state: normalizeAustralianState(selection.state ?? prev.state),
            postcode: selection.postcode ?? prev.postcode,
            country: selection.country ?? prev.country ?? "Australia",
            location_verified: selection.location_verified ?? prev.location_verified,
        }));
    };

    const handleDeleteExistingImage = async (image: PropertyImage) => {
        if (!image.id) {
            return;
        }

        const confirmed = window.confirm("Delete this image?");
        if (!confirmed) {
            return;
        }

        setDeletingImageIds((prev) => [...prev, image.id as string]);

        try {
            await deletePropertyMediaApi(image.id);
            setExistingImages((prev) => prev.filter((item) => item.id !== image.id));
        } catch (error) {
            console.error("Failed to delete property image.", error);
            window.alert("Failed to delete the image. Please try again.");
        } finally {
            setDeletingImageIds((prev) => prev.filter((id) => id !== image.id));
        }
    };

    const handleDeleteExistingVideo = async (video: PropertyVideo) => {
        if (!video.id || !window.confirm("Delete this video?")) return;
        setDeletingImageIds((prev) => [...prev, video.id as string]);
        try {
            await deletePropertyMediaApi(video.id);
            setExistingVideos((prev) => prev.filter((item) => item.id !== video.id));
        } catch {
            window.alert("Failed to delete the video. Please try again.");
        } finally {
            setDeletingImageIds((prev) => prev.filter((id) => id !== video.id));
        }
    };

    const handleDeleteFloorplan = async () => {
        if (!existingFloorplan?.id) return;
        if (!window.confirm("Remove this floorplan?")) return;
        await deletePropertyMediaApi(existingFloorplan.id);
        setExistingFloorplan(null);
    };

    const toggleFeature = (featureId: string) => {
        setForm((prev) => ({
            ...prev,
            features: (prev.features ?? []).map(String).includes(String(featureId))
                ? (prev.features ?? []).map(String).filter((id) => id !== String(featureId))
                : [...(prev.features ?? []).map(String), String(featureId)],
        }));
    };

    const updateFeatureQuantity = (featureId: string, value: string) => {
        setForm((prev) => ({ ...prev, feature_values: { ...(prev.feature_values ?? {}), [featureId]: value } }));
    };

    return (
        <ModalShell
            title={initialValues ? "Edit Property" : "Add Property"}
            badge={form.status}
            dialogClassName="mw-900px"
            onClose={onClose}
            onSubmit={handleSubmit}
            isSubmitting={isSubmitting}
            submitLabel={initialValues ? "Update Property" : "Create Property"}
            isValid={
                !!generatedTitle.trim()
                && !!form.property_type_id
                && !!propertyCategory
                && (propertyCategory !== "commercial" || !!form.transaction_status)
                && (!form.is_auction || !!form.auction_date)
                && (form.pricing_type !== "fixed" || (form.price !== undefined && form.price !== null && form.price !== ""))
                && (form.pricing_type !== "estimated" || (form.price_min !== undefined && form.price_min !== null && form.price_min !== "" && form.price_max !== undefined && form.price_max !== null && form.price_max !== "" && Number(form.price_min) <= Number(form.price_max)))
                && (!isSuperAdmin || !!form.organization_id)
            }
        >
            {locationMapError ? (
                <div className="alert alert-danger mb-6" role="alert">
                    <div className="fw-semibold">Google Maps is unavailable</div>
                    <div className="small mt-1">{locationMapError}</div>
                    <div className="small mt-1">You can still enter the address and coordinates manually. Property creation is not blocked by the map preview.</div>
                </div>
            ) : null}
            <ModalSection
                title="1. Basics & Ownership"
                description="Assign the organization, property classification, and listing description."
            >
            <div className="fv-row mb-7">
                {isSuperAdmin ? (
                    <>
                        <label className="required form-label">Organization</label>
                        <input
                            className="form-control form-control-solid"
                            value={organizationSearch}
                            onChange={(e) => setOrganizationSearch(e.target.value)}
                            placeholder="Search organizations by name or code"
                        />
                        <select
                            className="form-select form-select-solid mt-2"
                            value={form.organization_id ?? ""}
                            onChange={(e) => setForm((prev) => ({ ...prev, organization_id: e.target.value }))}
                            disabled={organizationsLoading}
                            required
                        >
                            <option value="">{organizationsLoading ? "Loading organizations..." : "Select organization"}</option>
                            {organizations.map((organization) => (
                                <option value={organization.id} key={organization.id}>
                                    {organization.name}{organization.display_id ? ` — ${organization.display_id}` : ""}
                                </option>
                            ))}
                        </select>
                        {organizationsError ? <div className="text-danger mt-2">{organizationsError}</div> : null}
                        {!organizationsLoading && !organizationsError && organizations.length === 0 ? <div className="text-muted mt-2">No organizations found.</div> : null}
                    </>
                ) : null}
            </div>
            <div className="fv-row mb-7">
                <label className="required form-label">Property Type</label>
                <div className="d-flex gap-3 mb-3">
                    {(["residential", "commercial"] as const).map((category) => (
                        <button
                            type="button"
                            key={category}
                            className={"btn " + (propertyCategory === category ? "btn-primary" : "btn-light") + " text-capitalize"}
                            onClick={() => {
                                if (initialValues && category !== propertyCategory && !window.confirm("Changing property category may require selecting a new property type. Continue?")) return;
                                setPropertyCategory(category);
                                setForm((prev) => ({ ...prev, property_type_id: "", transaction_status: undefined }));
                            }}
                        >
                            {category}
                        </button>
                    ))}
                </div>
                <select
                    className="form-select form-select-solid"
                    value={form.property_type_id ?? ""}
                    onChange={(e) => setForm((prev) => ({ ...prev, property_type_id: e.target.value }))}
                    required
                >
                    <option value="">Select {propertyCategory} property type</option>
                    {propertyTypes
                        .filter((type) => (type.category ?? "residential") === propertyCategory)
                        .map((type) => <option value={type.id} key={type.id}>{type.name}</option>)}
                </select>
                {propertyTypes.length === 0 ? <div className="text-muted fs-7 mt-2">Property types are loading or unavailable.</div> : null}
            </div>
            <div className="fv-row mb-7">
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
            </ModalSection>

            <ModalSection
                title="2. Measurements & Status"
                description="Dimensions, room counts, pricing model, and publication status."
            >
            <div className="fv-row mb-7">
                <label className="form-label">Property measurements</label>
                <div className="row g-3">
                    {measurementFields.filter(([field]) => applicableMeasurements.has(field)).map(([field, label, step]) => (
                        <div className="col-md-4" key={field}>
                            <label className="form-label fs-7">{label}</label>
                            <input type="number" min="0" step={step} className="form-control form-control-solid" value={form[field] ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))} />
                        </div>
                    ))}
                </div>
            </div>

            <div className="row">
                <div className="col-md-6 fv-row mb-7">
                    <label className={`${propertyCategory === "commercial" ? "required " : ""}form-label`}>
                        Transaction / Listing Status
                    </label>
                    <select className="form-select form-select-solid" value={form.transaction_status ?? ""}
                        onChange={(e) => setForm((prev) => ({ ...prev, transaction_status: e.target.value as PropertyFormValues["transaction_status"] }))}>
                        <option value="">{propertyCategory === "commercial" ? "Select status" : "Use listing purpose"}</option>
                        <option value="BUY">For Sale</option>
                        <option value="LEASE">{propertyCategory === "commercial" ? "For Lease" : "For Rent"}</option>
                        <option value="SOLD">Sold</option>
                        <option value="LEASED">Leased</option>
                    </select>
                    {propertyCategory !== "commercial" && (
                        <div className="text-muted fs-7 mt-2">Use this field to mark a property as Sold or Leased.</div>
                    )}
                </div>
                <div className="col-md-6 fv-row mb-7" />
            </div>

            <div className="fv-row mb-7">
                <label className="required form-label">Pricing Type</label>
                <select className="form-select form-select-solid" value={form.pricing_type ?? "fixed"} onChange={(e) => setForm((prev) => ({ ...prev, pricing_type: e.target.value as "fixed" | "estimated" }))}>
                    <option value="fixed">Fixed Price</option>
                    <option value="estimated">Estimated Price</option>
                </select>
                {form.pricing_type === "estimated" ? <div className="row mt-3"><div className="col-md-6"><label className="required form-label">Minimum Price</label><input type="number" min="0" step="0.01" className="form-control form-control-solid" value={form.price_min ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, price_min: e.target.value }))} /></div><div className="col-md-6"><label className="required form-label">Maximum Price</label><input type="number" min="0" step="0.01" className="form-control form-control-solid" value={form.price_max ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, price_max: e.target.value }))} /></div></div> : <div className="mt-3"><label className="required form-label">Price</label><input type="number" min="0" step="0.01" className="form-control form-control-solid" value={form.price ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))} /></div>}
            </div>

            <div className="fv-row mb-7">
                <label className="form-check form-check-custom form-check-solid">
                    <input
                        className="form-check-input"
                        type="checkbox"
                        checked={form.is_auction ?? false}
                        onChange={(e) => setForm((prev) => ({ ...prev, is_auction: e.target.checked }))}
                    />
                    <span className="form-check-label fw-semibold">Auction property</span>
                </label>
            </div>

            {form.is_auction ? (
                <div className="mb-7 rounded border p-5">
                    <h4 className="mb-4">Auction Details</h4>
                    <div className="row">
                        <div className="col-md-6 fv-row mb-4">
                            <label className="required form-label">Auction date</label>
                            <BriksyDatePicker ariaLabel="Auction date" value={form.auction_date ?? ""} onChange={(val) => setForm((prev) => ({ ...prev, auction_date: val }))} />
                        </div>
                        <div className="col-md-6 fv-row mb-4">
                            <label className="form-label">Auction time</label>
                            <input type="time" className="form-control form-control-solid" value={form.auction_time ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, auction_time: e.target.value }))} />
                        </div>
                        <div className="col-md-6 fv-row mb-4">
                            <label className="form-label">Location / venue</label>
                            <input className="form-control form-control-solid" value={form.auction_venue ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, auction_venue: e.target.value }))} />
                        </div>
                        <div className="col-md-6 fv-row mb-4">
                            <label className="form-label">Auctioneer</label>
                            <input className="form-control form-control-solid" value={form.auctioneer ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, auctioneer: e.target.value }))} />
                        </div>
                        <div className="col-md-6 fv-row mb-4">
                            <label className="form-label">Auction contact</label>
                            <input className="form-control form-control-solid" value={form.auction_contact ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, auction_contact: e.target.value }))} />
                        </div>
                        <div className="col-12 fv-row">
                            <label className="form-label">Additional information</label>
                            <textarea rows={3} className="form-control form-control-solid" value={form.auction_description ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, auction_description: e.target.value }))} />
                        </div>
                    </div>
                </div>
            ) : null}
            </ModalSection>

            <ModalSection
                title="3. Property Features"
                description="Select all indoor, outdoor, sustainability, and accessibility attributes."
            >

            <div className="fv-row mb-7">
                <label className="form-label">Property Features</label>
                {featuresLoading ? <div className="text-muted fs-7">Loading property features...</div> : null}
                {!featuresLoading && featureGroups.length === 0 ? <div className="text-muted fs-7">No property features are configured.</div> : null}
                <div className="d-flex flex-column gap-4">
                    {featureGroups.map((group) => (
                        <div key={group.id}>
                            <div className="fw-semibold mb-2">{group.name}</div>
                            <div className="row g-2">
                                {group.features.map((feature) => (
                                    ['bedrooms', 'bathrooms', 'car_spaces'].includes(feature.slug) ? null :
                                    <div className="col-md-6" key={feature.id}>
                                        <div className="d-flex align-items-center gap-3">
                                        {(() => {
                                            const featureId = String(feature.id);
                                            const isSelected = (form.features ?? []).map(String).includes(featureId);
                                            return <>
                                        <label className="form-check form-check-custom form-check-solid flex-grow-1">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleFeature(featureId)}
                                            />
                                            <span className="form-check-label">{feature.name}</span>
                                        </label>
                                        {feature.value_type === "number" && isSelected ? <input type="number" min="0" step="1" className="form-control form-control-solid" style={{ maxWidth: 110 }} value={form.feature_values?.[featureId] ?? ""} onChange={(e) => updateFeatureQuantity(featureId, e.target.value)} aria-label={`${feature.name} quantity`} /> : null}
                                            </>;
                                        })()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {isSuperAdmin ? (
                <div className="fv-row mb-7">
                    <label className="form-label">Status</label>

                    <select
                        className="form-select form-select-solid"
                        value={form.status}
                        onChange={(e) =>
                            setForm((prev) => ({
                                ...prev,
                                status: e.target.value as PropertyFormValues["status"],
                            }))
                        }
                    >
                        <option value="Draft">Draft</option>
                        <option value="Pending Review">Pending Review</option>
                        <option value="Approved">Approved</option>
                        <option value="Rejected">Rejected</option>
                        <option value="Published">Published</option>
                        <option value="Archived">Archived</option>
                    </select>
                </div>
            ) : null}
            </ModalSection>

            <ModalSection
                title="4. Property Location"
                description="Search and select the address. Suburb, postcode, and coordinates fill automatically."
            >
            {/* Location */}
            <div className="border rounded-3 p-4 mb-2">
                <div className="d-flex align-items-start justify-content-between gap-3 mb-3">
                    <div>
                        <h5 className="mb-1">Property location</h5>
                        <div className="text-muted fs-7">Search and select the address. The suburb, postcode and map coordinates will be filled automatically.</div>
                    </div>
                    {form.latitude && form.longitude ? <span className="badge badge-light-success">Location set</span> : null}
                </div>

                <LocationAutocomplete
                    value={form.full_address ?? form.address ?? ""}
                    onChange={(value) =>
                        setForm((prev) => ({
                            ...prev,
                            address: value,
                            address_line_1: value,
                            full_address: value,
                            formatted_address: value,
                            place_id: "",
                            latitude: "",
                            longitude: "",
                            suburb: "",
                            state: "",
                            postcode: "",
                            location_verified: false,
                        }))
                    }
                    onSelect={handleLocationSelect}
                    label="Address"
                    placeholder="Start typing an Australian address"
                />

                <details className="mt-2">
                    <summary className="cursor-pointer text-primary fw-semibold">Edit address details</summary>
                    <div className="pt-4">
                        <div className="row">
                            <div className="col-md-6">
                                <div className="fv-row mb-5">
                                    <label className="form-label">Address Line 1</label>
                                    <input className="form-control form-control-solid" value={form.address_line_1} onChange={(e) => setForm((prev) => ({ ...prev, address_line_1: e.target.value, address: e.target.value }))} />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="fv-row mb-5">
                                    <label className="form-label">Address Line 2</label>
                                    <input className="form-control form-control-solid" placeholder="Unit, suite or level (optional)" value={form.address_line_2} onChange={(e) => setForm((prev) => ({ ...prev, address_line_2: e.target.value }))} />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="fv-row mb-5">
                                    <label className="form-label">Suburb</label>
                                    <input className="form-control form-control-solid" value={form.suburb} onChange={(e) => setForm((prev) => ({ ...prev, suburb: e.target.value }))} />
                                </div>
                            </div>
                            <div className="col-md-6 mb-5"><AustralianStateSelect value={form.state} onChange={(value) => setForm((prev) => ({ ...prev, state: value }))} /></div>
                            <div className="col-md-6">
                                <div className="fv-row mb-5">
                                    <label className="form-label">Postcode</label>
                                    <input className="form-control form-control-solid" value={form.postcode} onChange={(e) => setForm((prev) => ({ ...prev, postcode: e.target.value }))} />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="fv-row mb-5">
                                    <label className="form-label">Country</label>
                                    <input className="form-control form-control-solid" value={form.country} onChange={(e) => setForm((prev) => ({ ...prev, country: e.target.value }))} />
                                </div>
                            </div>
                        </div>
                        <div className="fv-row">
                            <label className="form-label">Full Address</label>
                            <textarea rows={2} className="form-control form-control-solid" value={form.full_address ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, full_address: e.target.value, formatted_address: e.target.value }))} />
                        </div>
                    </div>
                </details>

                <div className="alert alert-light-primary mt-4 mb-0">
                    <label className="form-label fw-semibold mb-1">Property Listing Title</label>
                    <div className="fw-semibold">{generatedTitle}</div>
                    <div className="text-muted fs-7 mt-1">The listing title is automatically generated from the property address.</div>
                </div>

                <details className="mt-4">
                    <summary className="cursor-pointer text-primary fw-semibold">Adjust map position</summary>
                    <div className="pt-4">
                        <LocationMapPreview
                            latitude={form.latitude ?? null}
                            longitude={form.longitude ?? null}
                            address={form.formatted_address ?? form.full_address ?? form.address}
                            onChange={handleLocationSelect}
                            onError={setLocationMapError}
                            height={260}
                        />
                        <div className="text-muted fs-7 mt-2">Coordinates are filled automatically after selecting an address. Drag the marker or click the map only when the pin needs adjusting.</div>
                        <div className="row mt-4">
                            <div className="col-md-6">
                                <label className="form-label">Latitude</label>
                                <input type="number" step="any" className="form-control form-control-solid" placeholder="Auto-filled from address" value={form.latitude ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, latitude: e.target.value }))} />
                            </div>
                            <div className="col-md-6">
                                <label className="form-label">Longitude</label>
                                <input type="number" step="any" className="form-control form-control-solid" placeholder="Auto-filled from address" value={form.longitude ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, longitude: e.target.value }))} />
                            </div>
                        </div>
                    </div>
                </details>
            </div>

            <div className="row">
                <div className="col-md-6">
                    <div className="fv-row mb-7">
                        <label className="form-label">Location Verified</label>

                        {isSuperAdmin ? (
                            <select
                                className="form-select form-select-solid"
                                value={String(form.location_verified)}
                                onChange={(e) =>
                                    setForm((prev) => ({
                                        ...prev,
                                        location_verified: e.target.value === "true",
                                    }))
                                }
                            >
                                <option value="false">No</option>
                                <option value="true">Yes</option>
                            </select>
                        ) : (
                            <div className="form-control form-control-solid bg-light">
                                {form.location_verified ? "Verified" : "Pending super-admin review"}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            </ModalSection>

            <ModalSection
                title="5. Media, Floorplan & Reels"
                description="Upload property images, videos, floorplan, and marketing reels within your plan allowance."
            >
            {/* Existing Images */}
            {existingImages.length ? (
                <>
                    <label className="form-label">Existing Photos</label>

                    <div className="row g-3 mb-7">
                        {existingImages.map((img) => (
                            <div key={img.id ?? img.url} className="col-md-3">
                                <div className="position-relative">
                                    <img
                                        src={img.url}
                                        className="w-100 rounded border"
                                        style={{
                                            height: 150,
                                            objectFit: "cover",
                                        }}
                                    />

                                    {img.id ? (
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-light-danger btn-icon position-absolute top-0 end-0 m-2 shadow-sm"
                                            onClick={() => handleDeleteExistingImage(img)}
                                            disabled={deletingImageIds.includes(img.id)}
                                            aria-label="Delete image"
                                        >
                                            {deletingImageIds.includes(img.id) ? (
                                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true" />
                                            ) : (
                                                <span className="fw-bold fs-3" aria-hidden="true">×</span>
                                            )}
                                        </button>
                                    ) : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            ) : null}

            {/* Upload Images */}
            <div className="fv-row mb-7">
                <label className="form-label">Property Media</label>

                <MediaAllowanceSummary allowance={allowance} imageCount={existingImages.length + images.length} videoCount={existingVideos.length + videos.length} reelCount={existingReels.length + marketingReels.length} />

                <div className="border border-dashed border-gray-300 rounded p-5">
                    <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/x-msvideo,video/x-matroska,video/webm"
                        className="form-control"
                        disabled={!allowance.imagesIncluded && !allowance.videoIncluded}
                        onChange={(e) => handleMediaChange(Array.from(e.target.files ?? []))}
                    />

                    <div className="text-muted fs-7 mt-2">Upload images and videos together</div>
                    {mediaError && <div className="text-danger fs-7 mt-2">{mediaError}</div>}
                </div>

                {images.length > 0 && (
                    <div className="text-muted fs-7 mt-2">
                        {images.length} image(s) selected
                    </div>
                )}
            </div>

            {imagePreviews.length > 0 && (
                <div className="row g-3 mb-7">
                    {imagePreviews.map((preview, index) => (
                        <div key={index} className="col-md-3">
                            <div className="position-relative">
                                <img src={preview} className="w-100 rounded border" style={{ height: 150, objectFit: "cover" }} />
                                <button type="button" className="btn btn-sm btn-light-danger btn-icon position-absolute top-0 end-0 m-2 shadow-sm" onClick={() => removeSelectedImage(index)} aria-label="Remove selected image">
                                    <span className="fw-bold fs-3" aria-hidden="true">×</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Existing Videos */}
            {existingVideos.length ? (
                <>
                    <label className="form-label">Property Videos</label>

                    <div className="row g-3 mb-7">
                        {existingVideos.map((video) => (
                            <div key={video.id ?? video.url} className="col-md-6 position-relative">
                                <video
                                    src={video.url}
                                    controls
                                    className="w-100 rounded border"
                                />
                                {video.id ? <button type="button" className="btn btn-sm btn-light-danger btn-icon position-absolute top-0 end-0 m-2 shadow-sm" onClick={() => void handleDeleteExistingVideo(video)} disabled={deletingImageIds.includes(video.id)} aria-label="Delete video"><span className="fw-bold fs-3" aria-hidden="true">×</span></button> : null}
                            </div>
                        ))}
                    </div>
                </>
            ) : null}

            {videoPreviews.length > 0 && (
                <div className="row g-3">
                    {videoPreviews.map((preview, index) => (
                        <div key={index} className="col-md-6">
                            <div className="position-relative">
                                <video src={preview} controls className="w-100 rounded border" />
                                <button type="button" className="btn btn-sm btn-light-danger btn-icon position-absolute top-0 end-0 m-2 shadow-sm" onClick={() => removeSelectedVideo(index)} aria-label="Remove selected video">
                                    <span className="fw-bold fs-3" aria-hidden="true">×</span>
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <div className="fv-row mb-7 mt-4">
                <label className="form-label">Floorplan</label>
                {existingFloorplan ? <div className="mb-3 d-flex align-items-center gap-3"><img src={existingFloorplan.url} alt="Current floorplan" style={{ width: 120, height: 80, objectFit: "contain" }} className="rounded border" /><button type="button" className="btn btn-sm btn-light-danger" onClick={() => void handleDeleteFloorplan()}>Remove</button></div> : null}
                <input type="file" accept="image/*" className="form-control form-control-solid" onChange={(e) => setFloorplan(e.target.files?.[0] ?? null)} />
                <div className="text-muted fs-7 mt-2">Upload a floorplan image separately from the property gallery.</div>
            </div>

            <MarketingReelsSection existing={existingReels} selected={marketingReels} limit={allowance.reels} included={allowance.reelsIncluded} onChange={(files, thumbnails) => { setMarketingReels(files); setMarketingReelThumbnails(thumbnails ?? []); }} onDelete={async (id) => { await deleteMarketingReelApi(id); setExistingReels((items) => items.filter((item) => item.id !== id)); }} />
            </ModalSection>
        </ModalShell>
    );
};

export default PropertyModal;
