import { useEffect, useMemo, useState } from "react";
import { Content } from "../../../_metronic/layout/components/content";
import { useAuth, useRoleAccess } from "../../modules/auth";
import type { SettingItem } from "../../services/features/settings/settings.types";
import type { Organization } from "../../services/features/organization/organization.types";
import { NotificationPreferences } from "../../services/features/notifications/NotificationPreferences";
import {
  fetchCompanySettingsApi,
  fetchPlatformSettingsApi,
  updateCompanySettingsApi,
  updatePlatformSettingsApi,
} from "../../services/features/settings/settings.api";
import { fetchCurrentOrganizationApi, updateOrganizationApi, uploadOrganizationMediaApi } from "../../services/features/organization/organization.api";
import OpeningHoursEditor, { type OpeningHours } from "../../components/organization/OpeningHoursEditor";
import { useToast } from "../../services/ui/toast/useToast";
import { getApiErrorMessage } from "../../utils/apiErrors";
import { BriksySelect } from "../../modules/apps/component/BriksySelect";
import { ModalSection } from "../../modules/apps/component/ModalShell";
import "../../modules/apps/shared_table/entity-list/EntityList.css";
import "../../modules/apps/component/ModalShell.css";
import "./PermissionsPage.css";

const GROUP_DESC: Record<string, string> = {
  billing: "Default tax rate applied to invoices and plan checkouts.",
  branding: "Public site name and primary customer support email.",
  system: "Toggle maintenance mode during scheduled platform upgrades.",
  profile: "Manage your company profile picture and banner.",
};

const boolOpts = [
  { value: "true", label: "True" },
  { value: "false", label: "False" },
];

const SettingsPage = () => {
  const { isSuperAdmin } = useRoleAccess();
  const { entitlements } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<SettingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [organization, setOrganization] = useState<Organization | null>(null);
  const [openingHours, setOpeningHours] = useState<OpeningHours | null>(null);
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [bannerImage, setBannerImage] = useState<File | null>(null);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [mediaMessage, setMediaMessage] = useState<string | null>(null);
  const [mediaInputKey, setMediaInputKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    (isSuperAdmin ? fetchPlatformSettingsApi : fetchCompanySettingsApi)()
      .then((data) => active && setItems(data))
      .catch((err: unknown) => active && setError(err instanceof Error ? err.message : "Failed to load settings"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [isSuperAdmin]);

  useEffect(() => {
    if (isSuperAdmin) { setOrganization(null); return; }
    let active = true;
    void fetchCurrentOrganizationApi()
      .then((data) => { if (active) { setOrganization(data); setOpeningHours(data?.opening_hours ?? null); } })
      .catch(() => { if (active) setOrganization(null); });
    return () => { active = false; };
  }, [isSuperAdmin]);

  const grouped = useMemo(
    () =>
      items.reduce<Record<string, SettingItem[]>>((acc, item) => {
        const g = item.group ?? "general";
        (acc[g] ??= []).push(item);
        return acc;
      }, {}),
    [items],
  );

  const updateValue = (key: string, value: string) =>
    setItems((c) => c.map((item) => (item.key === key ? { ...item, value } : item)));

  const save = async () => {
    setSaving(true);
    try {
      const updated = await (isSuperAdmin ? updatePlatformSettingsApi : updateCompanySettingsApi)(items);
      setItems(updated);
      toast.success("Settings saved.");
    } catch (reason) {
      toast.danger(getApiErrorMessage(reason));
    } finally {
      setSaving(false);
    }
  };

  const saveOpeningHours = async () => {
    if (!organization) return;
    setSaving(true);
    try {
      setOrganization(await updateOrganizationApi(organization.id, { opening_hours: openingHours }));
      toast.success("Opening hours saved.");
    } catch (reason) {
      toast.danger(getApiErrorMessage(reason));
    } finally {
      setSaving(false);
    }
  };

  const uploadMedia = async () => {
    if (!organization || (!profileImage && !bannerImage)) return;
    setMediaLoading(true);
    setMediaMessage(null);
    try {
      const updated = await uploadOrganizationMediaApi(organization.id, {
        profile_image: profileImage ?? undefined,
        banner_image: bannerImage ?? undefined,
      });
      setOrganization(updated);
      setProfileImage(null);
      setBannerImage(null);
      setMediaInputKey((k) => k + 1);
      setMediaMessage("Images uploaded successfully.");
    } catch (err: unknown) {
      setMediaMessage(err instanceof Error ? err.message : "Failed to upload images.");
    } finally {
      setMediaLoading(false);
    }
  };

  const renderProfileMediaUpload = (group: string) => {
    if (isSuperAdmin || group.toLowerCase() !== "profile") return null;
    const profileEnabled = entitlements?.features?.business_profile?.enabled ?? false;
    return (
      <div className="border-top pt-5 mt-3">
        <div className="alert alert-light-info py-2 fs-7">Business profile media allowance<br />• One profile image and one banner image<br />• Only media included with your active plan is available publicly.</div>
        <div className="row g-5">
          <div className="col-12 col-lg-5">
            <label className="briksy-filter-field-label">Profile picture</label>
            <div className="d-flex align-items-center gap-4">
              <div className="symbol symbol-80px symbol-circle bg-light">
                {organization?.logo_url ? <img src={organization.logo_url} alt="Company profile" className="object-fit-cover" /> : <span className="text-muted fw-semibold">Logo</span>}
              </div>
              <input key={`profile-${mediaInputKey}`} className="form-control form-control-solid" type="file" accept="image/jpeg,image/png,image/webp" disabled={!profileEnabled} onChange={(e) => setProfileImage(e.target.files?.[0] ?? null)} />
            </div>
          </div>
          <div className="col-12 col-lg-7">
            <label className="briksy-filter-field-label">Banner picture</label>
            <div className="d-flex flex-column gap-3">
              <div className="rounded border bg-light overflow-hidden" style={{ height: 96 }}>
                {organization?.banner_url ? <img src={organization.banner_url} alt="Company banner" className="w-100 h-100 object-fit-cover" /> : <div className="d-flex align-items-center justify-content-center h-100 text-muted fw-semibold">Banner preview</div>}
              </div>
              <input key={`banner-${mediaInputKey}`} className="form-control form-control-solid" type="file" accept="image/jpeg,image/png,image/webp" disabled={!profileEnabled} onChange={(e) => setBannerImage(e.target.files?.[0] ?? null)} />
            </div>
          </div>
        </div>
        <div className="d-flex align-items-center justify-content-between gap-3 mt-5">
          {mediaMessage ? <div className="text-muted fs-7">{mediaMessage}</div> : !profileEnabled ? <div className="text-warning fs-7">Business Profile media is not included in your current plan.</div> : <div />}
          <button type="button" className="briksy-modal-btn-submit" onClick={uploadMedia} disabled={mediaLoading || !organization || !profileEnabled || (!profileImage && !bannerImage)}>
            {mediaLoading ? "Uploading..." : "Upload Images"}
          </button>
        </div>
      </div>
    );
  };

  return (
    <Content>
      <div className="briksy-page-header">
        <div className="briksy-header-titles">
          <h1 className="briksy-page-title">Settings</h1>
          <p className="briksy-page-subtitle">
            {isSuperAdmin ? "Platform configuration and notification delivery preferences." : "Company configuration and notification delivery preferences."}
          </p>
        </div>
        <span className="briksy-popover-pill d-inline-flex align-items-center gap-2" style={{ background: "#F6F1EA" }}>
          <span className="briksy-dot" style={{ background: "#1F7A4D" }} />
          {saving ? "Syncing..." : "All changes synced"}
        </span>
      </div>

      <div className="briksy-perm-card mb-6">
        <div className="briksy-perm-header">
          <div className="d-flex align-items-center gap-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#342511" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            <div>
              <div className="briksy-perm-title">{isSuperAdmin ? "Platform Settings" : "Company Settings"}</div>
              <div className="briksy-perm-sub">Billing defaults, brand identity, and maintenance controls.</div>
            </div>
          </div>

          <button type="button" className="briksy-modal-btn-submit" onClick={save} disabled={saving || loading || items.length === 0}>
            <span>✓</span>
            <span>{saving ? "Saving..." : "Save Settings"}</span>
          </button>
        </div>

        <div className="briksy-perm-body">
          {loading && <div className="text-muted py-4">Loading settings...</div>}
          {error && <div className="alert alert-danger mb-0">{error}</div>}
          {!loading && !error && Object.keys(grouped).length === 0 && <div className="text-muted py-4">No settings found.</div>}

          {!loading && !error && Object.entries(grouped).map(([group, groupItems], idx) => (
            <ModalSection
              key={group}
              title={`${idx + 1}. ${group.charAt(0).toUpperCase() + group.slice(1)}`}
              description={GROUP_DESC[group.toLowerCase()] ?? `Configure ${group} settings.`}
            >
              <div className="row g-4">
                {groupItems.map((item) => (
                  <div className={groupItems.length === 1 ? "col-md-6" : "col-md-6"} key={item.key}>
                    <label className="briksy-filter-field-label">{item.label ?? item.key}</label>
                    {item.type === "boolean" ? (
                      <BriksySelect
                        label={item.label ?? item.key}
                        options={boolOpts}
                        value={item.value}
                        onChange={(val) => updateValue(item.key, val)}
                      />
                    ) : (
                      <input
                        className="briksy-filter-input"
                        style={{ height: 38, background: "#FAF8F5" }}
                        value={item.value ?? ""}
                        onChange={(e) => updateValue(item.key, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
              {renderProfileMediaUpload(group)}
            </ModalSection>
          ))}
        </div>
      </div>

      {!isSuperAdmin && organization && (
        <div className="briksy-perm-card mb-6">
          <div className="briksy-perm-header">
            <div>
              <div className="briksy-perm-title">Opening hours</div>
              <div className="briksy-perm-sub">Manage the hours shown on your public Builder or Buyer Agent profile.</div>
            </div>
            <button type="button" className="briksy-modal-btn-submit" onClick={saveOpeningHours} disabled={saving}>
              <span>✓</span>
              <span>{saving ? "Saving..." : "Save Opening Hours"}</span>
            </button>
          </div>
          <div className="briksy-perm-body">
            <OpeningHoursEditor value={openingHours} onChange={setOpeningHours} />
          </div>
        </div>
      )}

      <NotificationPreferences />
    </Content>
  );
};

export default SettingsPage;
