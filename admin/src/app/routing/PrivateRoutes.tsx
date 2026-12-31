import { FC, Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import TopBarProgress from "react-topbar-progress-indicator";

import { getCSSVariableValue } from "../../_metronic/assets/ts/_utils";
import { WithChildren } from "../../_metronic/helpers";
import { MasterLayout } from "../../_metronic/layout/MasterLayout";
import {
  ModuleGuard,
  PermissionGuard,
  RoleGuard,
  useAuth,
} from "../modules/auth";
import { getRoleHomeRoute } from "../modules/auth/core/roleRoutes";

const DashboardWrapper = lazy(() =>
  import("../pages/dashboard/DashboardWrapper").then((m) => ({
    default: m.DashboardWrapper,
  })),
);
const StaffPage = lazy(() => import("../pages/user management/StaffPage"));
const AgentProfilesPage = lazy(() => import("../pages/user management/AgentProfilesPage"));
const SuperAdminAgentProfilesPage = lazy(() => import("../pages/platform/SuperAdminAgentProfilesPage"));
const SeekerPage = lazy(() => import("../pages/user management/SeekerPgae"));
const InvoicePage = lazy(() => import("../pages/platform/InvoicePage"));
const UserPage = lazy(() => import("../pages/user management/UserPage"));
const CompanyPage = lazy(() => import("../pages/user management/CompanyPage"));
const Subscription = lazy(() => import("../pages/Subscription/Subscription"));
const EmailTemplatePage = lazy(() => import("../pages/email/EmailTemplatePage"));
const PropertyListPage = lazy(() => import("../pages/user management/PropertyList"));
const PropertyMapPage = lazy(() => import("../pages/platform/PropertyMapPage"));
const PropertyOffersPage = lazy(() => import("../pages/platform/PropertyOffersPage"));
const ServiceOffersPage = lazy(() => import("../pages/platform/ServiceOffersPage"));
const ServiceListPage = lazy(() => import("../pages/user management/ServiceList"));
const ServiceCategoryPage = lazy(() => import("../pages/platform/ServiceCategoryPage"));
const PropertyAmenitiesPage = lazy(() => import("../pages/platform/PropertyAmenitiesPage"));
const AgentTypePage = lazy(() => import("../pages/platform/AgentTypePage"));
const BuyerBriefPage = lazy(() => import("../pages/platform/BuyerBriefPage"));
const BuilderProjectPage = lazy(() => import("../pages/platform/BuilderProjectPage"));
const HomeDesignPage = lazy(() => import("../pages/platform/HomeDesignPage"));
const HomeDesignDetailPage = lazy(() => import("../pages/platform/HomeDesignDetailPage"));
const BuilderMarketplacePage = lazy(() => import("../pages/platform/BuilderMarketplacePage"));
const InclusionPackagePage = lazy(() => import("../pages/platform/InclusionPackagePage"));
const BuilderCatalogueDetailPage = lazy(() => import("../pages/platform/BuilderCatalogueDetailPage"));
const BuilderAnalyticsPage = lazy(() => import("../pages/platform/BuilderAnalyticsPage"));
const InquiryPage = lazy(() => import("../pages/platform/InquiryPage"));
const PermissionsPage = lazy(() => import("../pages/platform/PermissionsPage"));
const SettingsPage = lazy(() => import("../pages/platform/SettingsPage"));
const WebhooksPage = lazy(() => import("../pages/platform/WebhooksPage"));
const WebhooksDocumentationPage = lazy(() => import("../pages/platform/WebhooksDocumentationPage"));
const OrderPage = lazy(() => import("../pages/platform/OrderPage"));
const CouponPage = lazy(() => import("../pages/platform/CouponPage"));
const PlanRequestPage = lazy(() => import("../pages/platform/PlanRequestPage"));
const DynamicIdSettingsPage = lazy(() => import("../pages/platform/DynamicIdSettingsPage"));
const AddonsPage = lazy(() => import("../pages/platform/AddonsPage"));
const SubscriptionsPage = lazy(() => import("../pages/platform/SubscriptionsPage"));
const AdminBillingPage = lazy(() => import("../pages/billing/AdminBillingPage"));
const AdminInvoicesPage = lazy(() => import("../pages/billing/AdminInvoicesPage"));
const AddonPurchasePage = lazy(() => import("../pages/billing/AddonPurchasePage"));
const BillingSuccessPage = lazy(() => import("../pages/billing/BillingSuccessPage"));
const BillingCancelPage = lazy(() => import("../pages/billing/BillingCancelPage"));
const NotificationsPage = lazy(() => import("../pages/notifications/NotificationsPage"));
const ActivityLogsPage = lazy(() => import("../pages/platform/ActivityLogsPage"));
const ReferralsPage = lazy(() => import("../pages/platform/ReferralsPage"));
const BriksyExclusiveOrganizationsPage = lazy(() => import("../pages/platform/BriksyExclusiveOrganizationsPage"));

const PrivateRoutes = () => {
  const { currentUser } = useAuth();
  const homeRoute = getRoleHomeRoute(currentUser?.roles ?? []);

  return (
    <Routes>
      <Route element={<MasterLayout />}>
        <Route path="auth/*" element={<Navigate to={homeRoute} replace />} />
        <Route path="/dashboard" element={<Navigate to={homeRoute} replace />} />
        <Route path="/super-admin" element={<Navigate to="/super-admin/dashboard" replace />} />
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

        <Route
          path="/super-admin/dashboard"
          element={
            <RoleGuard allow={["super_admin", "super_admin_employee"]}>
              <SuspensedView>
                <DashboardWrapper />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route path="/super-admin/users/*" element={<Navigate to="/super-admin/endusers" replace />} />
        <Route path="/super-admin/seekers/*" element={<Navigate to="/super-admin/endusers" replace />} />

        <Route path="/super-admin/agent-profiles/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><SuperAdminAgentProfilesPage /></SuspensedView></RoleGuard>} />

        <Route
          path="/admin/dashboard"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <DashboardWrapper />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/endusers/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <SeekerPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/companies/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <UserPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/briksy-exclusive/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <PermissionGuard anyOf={["company.view"]}>
                <SuspensedView>
                  <BriksyExclusiveOrganizationsPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/users/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["user_management"]}>
                <SuspensedView>
                  <StaffPage />
                </SuspensedView>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/agent-profiles/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["property_management", "builder_management"]}>
                <PermissionGuard anyOf={["user.view"]}>
                  <SuspensedView>
                    <AgentProfilesPage />
                  </SuspensedView>
                </PermissionGuard>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/businesses/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <CompanyPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/orders/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <OrderPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/property-offers/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["property_management", "builder_management"]}>
                <PermissionGuard anyOf={["property.view"]}>
                  <SuspensedView>
                    <PropertyOffersPage />
                  </SuspensedView>
                </PermissionGuard>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/service-offers/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["service_management"]}>
                <PermissionGuard anyOf={["service.view"]}>
                  <SuspensedView><ServiceOffersPage /></SuspensedView>
                </PermissionGuard>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/plan-requests/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <PlanRequestPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/inquiry/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["inquiry_management"]}>
                <SuspensedView>
                  <InquiryPage />
                </SuspensedView>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/auction-inquiries/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["property_management", "builder_management"]}>
                <SuspensedView><InquiryPage /></SuspensedView>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route path="/admin/service-inquiries/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["service_management"]}><SuspensedView><InquiryPage /></SuspensedView></ModuleGuard></RoleGuard>} />
        <Route path="/admin/agent-inquiries/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["buyer_management"]}><SuspensedView><InquiryPage /></SuspensedView></ModuleGuard></RoleGuard>} />

        <Route
          path="/admin/referrals/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <PermissionGuard anyOf={["referral.view"]}>
                <SuspensedView>
                  <ReferralsPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/staff/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <StaffPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/plans/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <Subscription />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/orders/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <OrderPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/property-offers/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <PropertyOffersPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/service-offers/*"
          element={<RoleGuard allow={["super_admin"]}><SuspensedView><ServiceOffersPage /></SuspensedView></RoleGuard>}
        />

        <Route
          path="/super-admin/invoices/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <InvoicePage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/referral-programs/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <PermissionGuard anyOf={["referral.view"]}>
                <SuspensedView>
                  <ReferralsPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/coupons/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <CouponPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/plan-requests/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <PlanRequestPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/inquiry/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <InquiryPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/auction-inquiries/*"
          element={<RoleGuard allow={["super_admin"]}><SuspensedView><InquiryPage /></SuspensedView></RoleGuard>}
        />

        <Route path="/super-admin/service-inquiries/*" element={<RoleGuard allow={["super_admin"]}><SuspensedView><InquiryPage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/agent-inquiries/*" element={<RoleGuard allow={["super_admin"]}><SuspensedView><InquiryPage /></SuspensedView></RoleGuard>} />

        <Route
          path="/super-admin/email-templates/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <EmailTemplatePage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/permissions/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <PermissionGuard anyOf={["permission.view", "permission.manage"]}>
                <SuspensedView>
                  <PermissionsPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/property-management/*"
          element={
            <RoleGuard allow={["super_admin", "super_admin_employee"]}>
              <SuspensedView>
                <PropertyListPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/property-map/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <PropertyMapPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/notifications/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <NotificationsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/pricing-inquiries/*"
          element={
            <RoleGuard allow={["super_admin", "super_admin_employee"]}>
              <PermissionGuard anyOf={["plan.view"]}>
                <SuspensedView>
                  <InquiryPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/activity-logs/*"
          element={
            <RoleGuard allow={["super_admin"]}>
              <PermissionGuard anyOf={["activity_logs.view"]}>
                <SuspensedView>
                  <ActivityLogsPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/services/*"
          element={
            <RoleGuard allow={["super_admin", "super_admin_employee"]}>
              <SuspensedView>
                <ServiceListPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/service-categories/*"
          element={
            <RoleGuard allow={["super_admin", "super_admin_employee"]}>
              <SuspensedView>
                <ServiceCategoryPage />
              </SuspensedView>
            </RoleGuard>
          }
        />
        <Route path="/super-admin/agent-types/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><AgentTypePage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/property-amenities/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><PropertyAmenitiesPage /></SuspensedView></RoleGuard>} />

        <Route
          path="/admin/services/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["service_management"]}>
                <PermissionGuard anyOf={["service.view"]}>
                  <SuspensedView>
                    <ServiceListPage />
                  </SuspensedView>
                </PermissionGuard>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route path="/admin/buyer-briefs/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["buyer_management"]}><SuspensedView><BuyerBriefPage /></SuspensedView></ModuleGuard></RoleGuard>} />
        <Route path="/super-admin/buyer-briefs/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuyerBriefPage /></SuspensedView></RoleGuard>} />
        <Route path="/admin/builder-projects/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderProjectPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/super-admin/builder-projects/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderProjectPage /></SuspensedView></RoleGuard>} />
        <Route path="/admin/home-designs/:id" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><HomeDesignDetailPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/home-designs/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><HomeDesignPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/inclusion-packages/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><InclusionPackagePage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/inclusion-packages/:id" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderCatalogueDetailPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/super-admin/home-designs/:id" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><HomeDesignDetailPage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/home-designs/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><HomeDesignPage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/inclusion-packages/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><InclusionPackagePage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/inclusion-packages/:id" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderCatalogueDetailPage /></SuspensedView></RoleGuard>} />
        <Route path="/admin/builder-profile/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></ModuleGuard></RoleGuard>} />
        <Route path="/admin/display-homes/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/display-homes/:id" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderCatalogueDetailPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/house-land-packages/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/house-land-packages/:id" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderCatalogueDetailPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/builder-enquiries/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/admin/builder-analytics/*" element={<RoleGuard allow={["admin", "admin_staff"]}><ModuleGuard anyOf={["builder_management"]}><PermissionGuard anyOf={["project.view"]}><SuspensedView><BuilderAnalyticsPage /></SuspensedView></PermissionGuard></ModuleGuard></RoleGuard>} />
        <Route path="/super-admin/display-homes/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/display-homes/:id" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderCatalogueDetailPage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/house-land-packages/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/house-land-packages/:id" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderCatalogueDetailPage /></SuspensedView></RoleGuard>} />
        <Route path="/super-admin/builder-enquiries/*" element={<RoleGuard allow={["super_admin", "super_admin_employee"]}><SuspensedView><BuilderMarketplacePage /></SuspensedView></RoleGuard>} />

        <Route
          path="/admin/property-management/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["property_management", "builder_management"]}>
                <PermissionGuard anyOf={["property.view"]}>
                  <SuspensedView>
                    <PropertyListPage />
                  </SuspensedView>
                </PermissionGuard>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/property-map/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <ModuleGuard anyOf={["property_management", "builder_management"]}>
                <PermissionGuard anyOf={["property.view"]}>
                  <SuspensedView>
                    <PropertyMapPage />
                  </SuspensedView>
                </PermissionGuard>
              </ModuleGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/notifications/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <NotificationsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/activity-logs/*"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <PermissionGuard anyOf={["activity_logs.view"]}>
                <SuspensedView>
                  <ActivityLogsPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/settings"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <SettingsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/dynamic-id-settings"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <DynamicIdSettingsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/addons"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <AddonsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/super-admin/subscriptions"
          element={
            <RoleGuard allow={["super_admin"]}>
              <SuspensedView>
                <SubscriptionsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/settings"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <SettingsPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/webhooks"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <PermissionGuard anyOf={["webhook.view"]}>
                <SuspensedView>
                  <WebhooksPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/webhooks/docs"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <PermissionGuard anyOf={["webhook.view"]}>
                <SuspensedView>
                  <WebhooksDocumentationPage />
                </SuspensedView>
              </PermissionGuard>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/billing"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <AdminBillingPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/invoices"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <AdminInvoicesPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/addons/purchase"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <AddonPurchasePage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route
          path="/admin/billing/success"
          element={
            // Stripe returns here immediately after payment. Do not apply the
            // admin role guard before the session/role hydration has finished;
            // newly created buyer-agent accounts can otherwise enter the
            // login redirect loop and render a blank page. The success page
            // only verifies the authenticated checkout session and provides
            // navigation back into the protected portal.
            <SuspensedView>
              <BillingSuccessPage />
            </SuspensedView>
          }
        />

        <Route
          path="/admin/billing/cancel"
          element={
            <RoleGuard allow={["admin", "admin_staff"]}>
              <SuspensedView>
                <BillingCancelPage />
              </SuspensedView>
            </RoleGuard>
          }
        />

        <Route path="/apps/*" element={<Navigate to={homeRoute} replace />} />
        <Route path="*" element={<Navigate to="/error/404" />} />
      </Route>
    </Routes>
  );
};

const SuspensedView: FC<WithChildren> = ({ children }) => {
  const baseColor = getCSSVariableValue("--bs-primary");
  TopBarProgress.config({
    barColors: {
      "0": baseColor,
    },
    barThickness: 1,
    shadowBlur: 5,
  });

  return <Suspense fallback={<TopBarProgress />}>{children}</Suspense>;
};

export { PrivateRoutes };
