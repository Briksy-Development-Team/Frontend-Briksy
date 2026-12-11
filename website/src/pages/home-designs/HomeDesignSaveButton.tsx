import { useEffect, useState } from 'react';
import { getSeekerFavorites, toggleSeekerFavorite } from '../../api/seeker/seeker.api';
import { trackBuilderAnalytics } from '../../api/seeker/organization.api';
import { useAuth } from '../../auth/AuthContext';

type Props = { designId: string; builderOrganizationId?: string };

export default function HomeDesignSaveButton({ designId, builderOrganizationId }: Props) {
  const { isAuthenticated, isSeeker } = useAuth();
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || !isSeeker) return;
    let active = true;
    void getSeekerFavorites('home_design').then((response) => {
      if (active) setSaved((response.data ?? []).some((item) => String(item.target?.id ?? '') === designId));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [designId, isAuthenticated, isSeeker]);

  const toggle = async () => {
    if (!isAuthenticated || !isSeeker || saving) return;
    setSaving(true);
    try {
      const response = await toggleSeekerFavorite(designId, 'home_design');
      setSaved(response.data.action === 'added');
      if (builderOrganizationId) void trackBuilderAnalytics(builderOrganizationId, { event_type: response.data.action === 'added' ? 'home_design_save' : 'home_design_unsave', home_design_id: designId }).catch(() => undefined);
    } finally {
      setSaving(false);
    }
  };

  return <button type="button" onClick={() => void toggle()} disabled={saving || !isAuthenticated || !isSeeker} className="text-xs text-primary-brown underline disabled:cursor-not-allowed disabled:opacity-50" title={!isAuthenticated ? 'Sign in to save designs' : undefined}>{saved ? 'Saved' : 'Save design'}</button>;
}
