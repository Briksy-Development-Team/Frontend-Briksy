import { useState } from "react";
import { useNotifications } from "./useNotifications";
import { desktopAlertsOn, desktopAlertsSupported, turnOffDesktopAlerts, turnOnDesktopAlerts } from "./desktopAlerts";
import { BUSINESS_GROUPS, PLATFORM_GROUPS, type NotificationGroup } from "./notificationGroups";
import { BriksySelect } from "../../../modules/apps/component/BriksySelect";

const channelOpts = [
  { value: "true", label: "Enabled" },
  { value: "false", label: "Disabled" },
];

type SwitchProps = { label: string; hint: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void };

const PreferenceSwitch = ({ label, hint, checked, disabled, onChange }: SwitchProps) => (
  <label className="form-check form-switch form-check-custom form-check-solid d-flex justify-content-between gap-4">
    <span>
      <span className="d-block fw-semibold text-gray-800">{label}</span>
      <span className="d-block text-muted fs-7">{hint}</span>
    </span>
    <input
      className="form-check-input flex-shrink-0"
      type="checkbox"
      role="switch"
      aria-label={label}
      checked={checked}
      disabled={disabled}
      onChange={(event) => onChange(event.target.checked)}
    />
  </label>
);

const NotificationPreferences = () => {
  const { scope, preferences, updatePreferences, loading } = useNotifications();
  const [desktopOn, setDesktopOn] = useState(desktopAlertsOn);
  const [desktopBlocked, setDesktopBlocked] = useState(false);
  const [saving, setSaving] = useState(false);
  const groups = scope === "super-admin" ? PLATFORM_GROUPS : BUSINESS_GROUPS;

  const desktopHint = !desktopAlertsSupported()
    ? "This browser does not support desktop pop-ups."
    : desktopBlocked
      ? "Your browser is blocking pop-ups from Briksy. Allow notifications in the site settings, then try again."
      : "Shown while Briksy is open in a tab, even if you are using another window.";

  const changeDesktop = async (on: boolean) => {
    if (!on) turnOffDesktopAlerts();
    const allowed = on && (await turnOnDesktopAlerts());
    setDesktopBlocked(on && !allowed);
    setDesktopOn(allowed);
  };

  const changeGroup = async (group: NotificationGroup, on: boolean) => {
    if (!preferences) return;
    setSaving(true);
    try {
      await updatePreferences({
        type_preferences: {
          ...(preferences.type_preferences ?? {}),
          ...Object.fromEntries(group.types.map((type) => [type, on])),
        },
      });
    } finally {
      setSaving(false);
    }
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
            <div className="briksy-perm-sub">Choose how Briksy contacts you, and about what.</div>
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
              <PreferenceSwitch
                label="Desktop pop-ups on this computer"
                hint={desktopHint}
                checked={desktopOn}
                disabled={!desktopAlertsSupported()}
                onChange={(on) => void changeDesktop(on)}
              />
            </div>

            <div className="border-top pt-4 d-flex flex-column gap-4">
              <div className="briksy-filter-field-label mb-0">What to notify me about</div>
              {groups.map((group) => (
                <PreferenceSwitch
                  key={group.label}
                  label={group.label}
                  hint={group.hint}
                  checked={group.types.some((type) => preferences.type_preferences?.[type] !== false)}
                  disabled={saving}
                  onChange={(on) => void changeGroup(group, on)}
                />
              ))}
              <div className="text-muted fs-7">Password and email confirmation messages are always sent.</div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export { NotificationPreferences };
