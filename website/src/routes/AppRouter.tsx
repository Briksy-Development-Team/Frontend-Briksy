import { Navigate, Route, Routes } from 'react-router-dom'
import Home from '../pages/home/Home'
import MainLayout from './MainLayout'
import Register from '../pages/auth/register/Register'
import Terms from "../pages/home/terms/Terms";
import PrivacyPolicy from "../pages/home/privacy/PrivacyPolicy";
import Pricing from "../pages/home/subscription/Pricing";
import CheckoutInvitationPage from "../pages/checkout/CheckoutInvitationPage";
import SearchPage from "../pages/search/SearchPage";
import Error from "../components/error/Error";
import Coming from "../components/coming/Coming";
import Notification from "../components/notification/Notification.tsx";
import Help from "../components/help/Help.tsx";
import PropertyDetail from "../pages/detail/property/PropertyDetail";
import BuilderDetail from "../pages/detail/builder/BuilderDetail";
import BuilderProjectDetail from "../pages/detail/builder/BuilderProjectDetail";
import HomeDesignDetail from "../pages/detail/builder/HomeDesignDetail";
import BuilderCatalogueDetail from "../pages/detail/builder/BuilderCatalogueDetail";
import HomeDesignSearchPage from "../pages/home-designs/HomeDesignSearchPage";
import BuilderCatalogueSearchPage from "../pages/home-designs/BuilderCatalogueSearchPage";
import ServiceDetail from "../pages/detail/service/ServiceDetail";
import AgentDetail from "../pages/detail/agent/AgentDetail";
import Login from "../pages/auth/login/Login.tsx";
import ProtectedRoute from './ProtectedRoute.tsx'
import VerifyEmail from "../pages/auth/VerifyEmail";
import Profile from '../pages/profile/Profile.tsx'
import BlogsPage from "../pages/blogs/BlogsPage";
import BlogDetail from "../pages/blogs/BlogDetail";
import PublicInfoPage from "../pages/static/PublicInfoPage";
import Myprofile from "../components/profile-options/myprofile/Myprofile";
import Mysavedata from "../components/profile-options/mysavedata/Mysavedata";
import Myprivacy from "../components/profile-options/myprivacy/Myprivacy";
import CollectionsPage from "../components/profile-options/collections/CollectionsPage";
import CollectionDetailPage from "../components/profile-options/collections/CollectionDetailPage";
import MyCalendar from "../components/profile-options/calendar/MyCalendar";
import AppEnquiries from "../mobile_app/pages/enquiries/AppEnquiries";

const AppRouter = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/registration" element={<Register />} />
        <Route path="/reset-password" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/subs" element={<Pricing />} />
        <Route path="/checkout/invite/:token" element={<CheckoutInvitationPage />} />
        <Route path="/checkout" element={<CheckoutInvitationPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="profile" element={<Profile />}>
            <Route index element={<Myprofile />} />
            <Route path="personal-info" element={<Myprofile />} />
            <Route path="saved-search" element={<Mysavedata />} />
            <Route path="collections" element={<CollectionsPage showBack={false} />} />
            <Route path="collections/:id" element={<CollectionDetailPage showBack={false} />} />
            <Route path="notifications" element={<Notification />} />
            <Route path="enquiries" element={<AppEnquiries />} />
            <Route path="calendar" element={<MyCalendar />} />
            <Route path="privacy" element={<Myprivacy />} />
          </Route>
          <Route path="/saved" element={<CollectionsPage showBack={false} />} />
          <Route path="enquiries" element={<AppEnquiries />} />
        </Route>
        <Route path="/calendar" element={<Navigate to="/profile/calendar" replace />} />
        <Route path="/collections" element={<Navigate to="/profile/collections" replace />} />

        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />

        <Route path="/notification" element={<Notification />} />
        <Route path="/help-support" element={<Help />} />
        <Route path="/help" element={<Help />} />
        <Route path="/company-details" element={<PublicInfoPage kind="about" />} />
        <Route path="/how-we-verify" element={<PublicInfoPage kind="verification" />} />
        <Route path="/cookie-policy" element={<PublicInfoPage kind="cookies" />} />
        <Route path="/list-your-business" element={<Navigate to="/register" replace />} />

        <Route path="/" element={<Home />} />

        <Route path="/result" element={<SearchPage />} />
        <Route path="/buy" element={<SearchPage />} />
        <Route path="/sold" element={<SearchPage />} />
        <Route path="/rent" element={<SearchPage />} />
        <Route path="/builders" element={<SearchPage />} />
        <Route path="/agents" element={<SearchPage />} />
        <Route path="/professionals" element={<SearchPage />} />
        <Route path="/commercials" element={<SearchPage />} />
        <Route path="/auction" element={<SearchPage />} />
        <Route path="/auctions" element={<SearchPage />} />
        <Route path="/property/:id" element={<PropertyDetail />} />
        <Route path="/auction/:id" element={<PropertyDetail />} />
        <Route path="/builder/:id" element={<BuilderDetail />} />
        <Route path="/agent/:id" element={<AgentDetail />} />
        <Route path="/builder-project/:id" element={<BuilderProjectDetail />} />
        <Route path="/home-design/:id" element={<HomeDesignDetail />} />
        <Route path="/display-home/:id" element={<BuilderCatalogueDetail kind="display" />} />
        <Route path="/house-land-package/:id" element={<BuilderCatalogueDetail kind="package" />} />
        <Route path="/home-designs" element={<HomeDesignSearchPage />} />
        <Route path="/display-homes" element={<BuilderCatalogueSearchPage kind="display" />} />
        <Route path="/house-and-land" element={<BuilderCatalogueSearchPage kind="package" />} />
        <Route path="/service/:id" element={<ServiceDetail />} />

        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blogs/:id" element={<BlogDetail />} />
        <Route path="*" element={<Error />} />
      </Route>
      <Route path="/error" element={<Error />} />
      <Route path="/coming-soon" element={<Coming />} />
    </Routes>
  )
}

export default AppRouter
