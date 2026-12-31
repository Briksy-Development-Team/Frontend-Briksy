import { useEffect, useState } from "react";
import { ModalShell } from "../../../../modules/apps/component/ModalShell";
import type { Organization, OrganizationFormValues, OrganizationOffice } from "../organization.types";
import { LocationAutocomplete, type LocationSelection } from "../../maps/LocationAutocomplete";
import { normalizeAustralianMobile } from "../../../../utils/australianMobile";

type Props = {
  initialValues?: Organization | null;
  isSubmitting?: boolean;
  enableMediaUpload?: boolean;
  showVerificationToggle?: boolean;
  onClose: () => void;
  onSubmit: (values: OrganizationFormValues) => void;
};

const OrganizationModal = ({ initialValues, isSubmitting, enableMediaUpload = false, showVerificationToggle = true, onClose, onSubmit }: Props) => {
  const organizationTypeSlug = String(initialValues?.type?.slug ?? "").toLowerCase();
  const isAbnVerifiedCategory = ["trades-professionals", "solo-traders", "builders", "buyers-agent"].includes(organizationTypeSlug)
    || initialValues?.type?.plan_family === "property_owner";
  const canManageOffices = organizationTypeSlug === "builders" || organizationTypeSlug.includes("agent") || organizationTypeSlug.includes("real-estate") || organizationTypeSlug.includes("commercial") || organizationTypeSlug.includes("trades") || organizationTypeSlug.includes("solo-trader") || initialValues?.business_type === "solo_trader";
  const emptyOffice = (): OrganizationOffice => ({ name: "", address: "", state: "", postcode: "", latitude: null, longitude: null, contact_phone: "", contact_email: "" });
  const [form, setForm] = useState<OrganizationFormValues>({
    name: initialValues?.name ?? "",
    contact_email: initialValues?.contact_email ?? "",
    contact_phone: initialValues?.contact_phone ?? "",
    google_reviews_url: initialValues?.google_reviews_url ?? "",
    address: initialValues?.address ?? "",
    state: initialValues?.state ?? "",
    postcode: initialValues?.postcode ?? "",
    latitude: initialValues?.latitude ?? undefined,
    longitude: initialValues?.longitude ?? undefined,
    business_type: (initialValues?.business_type as OrganizationFormValues["business_type"]) ?? "company",
    business_verification_status: (initialValues?.business_verification_status as OrganizationFormValues["business_verification_status"]) ?? "pending",
    abn: initialValues?.abn ?? "",
    acn: initialValues?.acn ?? "",
    is_verified: initialValues?.is_verified ?? false,
    profile_image: undefined,
    banner_image: undefined,
    offices: initialValues?.offices ?? [],
  });

  const handleLocationSelect = (selection: LocationSelection) => {
    setForm((current) => ({
      ...current,
      address: selection.full_address ?? selection.formatted_address ?? selection.address ?? current.address,
      latitude: selection.latitude ?? current.latitude,
      longitude: selection.longitude ?? current.longitude,
      state: selection.state ?? current.state,
      postcode: selection.postcode ?? current.postcode,
    }));
  };

  useEffect(() => {
    setForm({
      name: initialValues?.name ?? "",
      contact_email: initialValues?.contact_email ?? "",
      contact_phone: initialValues?.contact_phone ?? "",
      google_reviews_url: initialValues?.google_reviews_url ?? "",
      address: initialValues?.address ?? "",
      state: initialValues?.state ?? "",
      postcode: initialValues?.postcode ?? "",
      latitude: initialValues?.latitude ?? undefined,
      longitude: initialValues?.longitude ?? undefined,
      business_type: (initialValues?.business_type as OrganizationFormValues["business_type"]) ?? "company",
      business_verification_status: (initialValues?.business_verification_status as OrganizationFormValues["business_verification_status"]) ?? "pending",
      abn: initialValues?.abn ?? "",
      acn: initialValues?.acn ?? "",
      is_verified: initialValues?.is_verified ?? false,
      profile_image: undefined,
      banner_image: undefined,
      offices: initialValues?.offices ?? [],
    });
  }, [initialValues]);

  const updateOffice = (index: number, values: Partial<OrganizationOffice>) => {
    setForm((current) => ({
      ...current,
      offices: (current.offices ?? []).map((office, officeIndex) => officeIndex === index ? { ...office, ...values } : office),
    }));
  };

  const removeOffice = (index: number) => {
    setForm((current) => ({ ...current, offices: (current.offices ?? []).filter((_, officeIndex) => officeIndex !== index) }));
  };

  return (
    <ModalShell
      title={initialValues ? "Edit Organization" : "Add Organization"}
      onClose={onClose}
      onSubmit={() => onSubmit(form)}
      isSubmitting={isSubmitting}
      submitLabel={initialValues ? "Update Organization" : "Create Organization"}
      isValid={!!form.name}
    >
      <div className="fv-row mb-4">
        <label className="form-label required">Name</label>
        <input className="form-control form-control-solid" value={form.name} onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))} />
      </div>
      <div className="fv-row mb-4">
        <label className="form-label">Email</label>
        <input className="form-control form-control-solid" value={form.contact_email ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, contact_email: e.target.value }))} />
      </div>
      <div className="fv-row mb-4">
        <label className="form-label">Phone</label>
        <input type="tel" inputMode="numeric" placeholder="+61 400 000 000" className="form-control form-control-solid" value={form.contact_phone ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, contact_phone: normalizeAustralianMobile(e.target.value) }))} />
      </div>
      <div className="fv-row mb-4">
        <label className="form-label">Google reviews profile link</label>
        <input type="url" className="form-control form-control-solid" placeholder="https://www.google.com/maps/..." value={form.google_reviews_url ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, google_reviews_url: e.target.value }))} />
        <div className="form-text">Customers can open this link from the Average Rating field on your public profile.</div>
      </div>
      <LocationAutocomplete
        value={form.address ?? ""}
        onChange={(value) => setForm((prev) => ({ ...prev, address: value }))}
        onSelect={handleLocationSelect}
        label="Address"
        placeholder="Search for an address"
      />
      {canManageOffices && (
        <div className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div>
              <label className="form-label mb-1">Offices / branches</label>
              <div className="form-text mt-0">Add each office or branch linked to this organization.</div>
            </div>
            <button type="button" className="btn btn-sm btn-light-primary" onClick={() => setForm((current) => ({ ...current, offices: [...(current.offices ?? []), emptyOffice()] }))}>Add office</button>
          </div>
          {(form.offices ?? []).map((office, index) => (
            <div key={office.id ?? `office-${index}`} className="border rounded p-4 mb-3">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="fw-semibold">Office / branch {index + 1}</span>
                <button type="button" className="btn btn-sm btn-light-danger" onClick={() => removeOffice(index)}>Remove</button>
              </div>
              <div className="row">
                <div className="col-md-6 fv-row mb-4">
                  <label className="form-label required">Office name</label>
                  <input className="form-control form-control-solid" placeholder="Head office" value={office.name} onChange={(event) => updateOffice(index, { name: event.target.value })} />
                </div>
                <div className="col-md-6 fv-row mb-4">
                  <label className="form-label">Phone</label>
                  <input className="form-control form-control-solid" value={office.contact_phone ?? ""} onChange={(event) => updateOffice(index, { contact_phone: normalizeAustralianMobile(event.target.value) })} />
                </div>
              </div>
              <LocationAutocomplete
                value={office.address ?? ""}
                onChange={(value) => updateOffice(index, { address: value })}
                onSelect={(selection) => updateOffice(index, {
                  address: selection.full_address ?? selection.formatted_address ?? selection.address ?? office.address,
                  state: selection.state ?? office.state,
                  postcode: selection.postcode ?? office.postcode,
                  latitude: selection.latitude ?? office.latitude,
                  longitude: selection.longitude ?? office.longitude,
                })}
                label="Office address"
                placeholder="Search for an office address"
              />
              <div className="row">
                <div className="col-md-6 fv-row mb-2"><label className="form-label">Email</label><input type="email" className="form-control form-control-solid" value={office.contact_email ?? ""} onChange={(event) => updateOffice(index, { contact_email: event.target.value })} /></div>
                <div className="col-md-3 fv-row mb-2"><label className="form-label">State</label><input className="form-control form-control-solid" value={office.state ?? ""} onChange={(event) => updateOffice(index, { state: event.target.value })} /></div>
                <div className="col-md-3 fv-row mb-2"><label className="form-label">Postcode</label><input className="form-control form-control-solid" value={office.postcode ?? ""} onChange={(event) => updateOffice(index, { postcode: event.target.value })} /></div>
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="row">
        <div className="col-md-6 fv-row mb-4">
          <label className="form-label">Business Type</label>
          <select className="form-select form-select-solid" value={form.business_type} onChange={(e) => setForm((prev) => ({ ...prev, business_type: e.target.value as OrganizationFormValues["business_type"] }))}>
            <option value="organisation">Organisation</option>
            <option value="company">Company</option>
            <option value="solo_trader">Trades and Professional</option>
          </select>
        </div>
        {!isAbnVerifiedCategory && <div className="col-md-6 fv-row mb-4">
          <label className="form-label">Verification Status</label>
          <select className="form-select form-select-solid" value={form.business_verification_status} onChange={(e) => setForm((prev) => ({ ...prev, business_verification_status: e.target.value as OrganizationFormValues["business_verification_status"], is_verified: e.target.value === "verified" }))}>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>}
      </div>
      <div className="row">
        <div className="col-md-6 fv-row mb-4">
          <label className="form-label">ABN</label>
          <input className="form-control form-control-solid" value={form.abn ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, abn: e.target.value }))} />
        </div>
        <div className="col-md-6 fv-row mb-4">
          <label className="form-label">ACN</label>
          <input className="form-control form-control-solid" value={form.acn ?? ""} onChange={(e) => setForm((prev) => ({ ...prev, acn: e.target.value }))} />
        </div>
      </div>
      {enableMediaUpload && (
        <div className="row">
          <div className="col-md-6 fv-row mb-4">
            <label className="form-label">Profile picture</label>
            <input
              className="form-control form-control-solid"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setForm((prev) => ({ ...prev, profile_image: event.target.files?.[0] }))}
            />
            <div className="form-text">JPG, PNG, or WebP up to 5 MB.</div>
          </div>
          <div className="col-md-6 fv-row mb-4">
            <label className="form-label">Banner picture</label>
            <input
              className="form-control form-control-solid"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => setForm((prev) => ({ ...prev, banner_image: event.target.files?.[0] }))}
            />
            <div className="form-text">JPG, PNG, or WebP up to 5 MB.</div>
          </div>
        </div>
      )}
      {showVerificationToggle && !isAbnVerifiedCategory && (
        <div className="fv-row mb-2">
          <label className="form-check form-switch form-check-custom form-check-solid">
            <input className="form-check-input" type="checkbox" checked={Boolean(form.is_verified)} onChange={(e) => setForm((prev) => ({ ...prev, is_verified: e.target.checked }))} />
            <span className="form-check-label ms-3">Verified</span>
          </label>
        </div>
      )}
    </ModalShell>
  );
};

export default OrganizationModal;
