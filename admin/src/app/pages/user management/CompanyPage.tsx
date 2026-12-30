import { useState } from "react";
import { Route, Routes } from "react-router-dom";
import OrganizationPage from "./user/OrganizationPage";
import GenericDetailPage from "../../modules/apps/shared_table/entity-list/components/GenericDetailPage";
import OrganizationModal from "../../services/features/organization/component/OrganizationModal";
import { useRoleAccess, usePermissionAccess } from "../../modules/auth";
import { useToast } from "../../services/ui/toast/useToast";
import type { Organization, OrganizationFormValues } from "../../services/features/organization/organization.types";
import { updateOrganizationApi, uploadOrganizationMediaApi } from "../../services/features/organization/organization.api";

const CompanyPage = () => {
  const { isSuperAdmin } = useRoleAccess();
  const { hasPermission } = usePermissionAccess();
  const toast = useToast();
  const canUpdate = !isSuperAdmin && hasPermission("company.update");
  const [editingOrganization, setEditingOrganization] = useState<Organization | null>(null);
  const [saving, setSaving] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const rowActions = canUpdate
    ? [
        {
          label: "Edit",
          permission: "company.update",
          onClick: (row: Organization) => setEditingOrganization(row),
        },
      ]
    : [];

  const handleUpdate = async (values: OrganizationFormValues) => {
    if (!editingOrganization) return;
    setSaving(true);
    try {
      const { profile_image, banner_image, ...organizationValues } = values;
      await updateOrganizationApi(editingOrganization.id, organizationValues);
      if (profile_image || banner_image) {
        await uploadOrganizationMediaApi(editingOrganization.id, { profile_image, banner_image });
      }
      setEditingOrganization(null);
      setRefreshKey((k) => k + 1);
      toast.success("Organization updated.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Routes>
        <Route index element={<OrganizationPage />} />
        <Route path=":id" element={<GenericDetailPage rowActions={rowActions} refreshKey={refreshKey} />} />
      </Routes>

      {editingOrganization && (
        <OrganizationModal
          initialValues={editingOrganization}
          isSubmitting={saving}
          enableMediaUpload
          showVerificationToggle={!isSuperAdmin}
          onClose={() => setEditingOrganization(null)}
          onSubmit={handleUpdate}
        />
      )}
    </>
  );
};

export default CompanyPage;
