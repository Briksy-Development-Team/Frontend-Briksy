import { useState } from "react";
import { useNotifications } from "./useNotifications";
import type { NotificationPreference } from "./notifications.types";
import { BriksySelect } from "../../../modules/apps/component/BriksySelect";

const channelOpts = [
  { value: "true", label: "Enabled" },
  { value: "false", label: "Disabled" },
];

const overrideOpts = [
  { value: "true", label: "Enable" },
  { value: "false", label: "Disable" },
];

const NotificationPreferences = () => {
  const { preferences, updatePreferences, loading } = useNotifications();
  const [typeKey, setTypeKey] = useState("");
  const [typeValue, setTypeValue] = useState(true);

  const saveTypePreference = async () => {
    if (!preferences) return;
    await updatePreferences({
      type_preferences: {
        ...(preferences.type_preferences ?? {}),
        [typeKey]: typeValue,
      },
    } as Partial<NotificationPreference>);
    setTypeKey("");
    setTypeValue(true);
  };

  return (
    <div className="briksy-perm-card">
      <div className="briksy-perm-header">
        <div className="d-flex align-items-center gap-3">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#342511" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <div>
            <div className="briksy-perm-title">Notification Preferences</div>
            <div className="briksy-perm-sub">Global delivery channels and event-level preference overrides.</div>
          </div>
        </div>
      </div>

      <div className="briksy-perm-body">
        {loading && !preferences ? <div className="alert alert-light mb-0">Loading preferences...</div> : null}

        {preferences ? (
          <div className="d-flex flex-column gap-5">
            <div className="row g-4">
              <div className="col-md-6">
                <label className="briksy-filter-field-label">In-app notifications</label>
                <BriksySelect
                  label="In-app notifications"
                  options={channelOpts}
                  value={String(preferences.in_app_enabled)}
                  onChange={(val) => void updatePreferences({ in_app_enabled: val === "true" })}
                />
              </div>
              <div className="col-md-6">
                <label className="briksy-filter-field-label">Email notifications</label>
                <BriksySelect
                  label="Email notifications"
                  options={channelOpts}
                  value={String(preferences.email_enabled)}
                  onChange={(val) => void updatePreferences({ email_enabled: val === "true" })}
                />
              </div>
            </div>

            <div className="border-top pt-4">
              <label className="briksy-filter-field-label">Type preference override</label>
              <div className="row g-3 align-items-center">
                <div className="col-md-6">
                  <input
                    className="briksy-filter-input"
                    style={{ height: 38, background: "#FAF8F5" }}
                    value={typeKey}
                    onChange={(event) => setTypeKey(event.target.value)}
                    placeholder="e.g. property_created"
                  />
                </div>
                <div className="col-md-3">
                  <BriksySelect
                    label="Action"
                    options={overrideOpts}
                    value={String(typeValue)}
                    onChange={(val) => setTypeValue(val === "true")}
                  />
                </div>
                <div className="col-md-3">
                  <button type="button" className="briksy-modal-btn-submit w-100 justify-content-center" style={{ height: 38 }} onClick={saveTypePreference} disabled={!typeKey}>
                    Save override
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export { NotificationPreferences };
