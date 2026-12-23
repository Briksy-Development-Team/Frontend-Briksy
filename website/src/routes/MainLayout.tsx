import { useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Footer from '../components/footer/Footer';
import Navbar from '../components/nav/Navbar';
import BottomNav from '../mobile_app/navigation/BottomNav';
import LocationPermissionPrompt from '../components/location/LocationPermissionPrompt';
import { useIsMobileApp } from '../utils/platform';
import { useMobileWelcome } from '../utils/welcome';
import AppWelcome from '../mobile_app/pages/welcome/AppWelcome';
import AiModeModal from '../components/search/AiModeModal';

import { getNavbarVisibilityClass, isNavbarHiddenBelowMd, isBottomNavHidden } from './navConfig';

const MainLayout = () => {
    const [mode, setMode] = useState<"collapsed" | "search" | "ai">("collapsed");
    const [announcementVisible, setAnnouncementVisible] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();
    const isApp = useIsMobileApp();
    const { showWelcome, completeWelcome } = useMobileWelcome(isApp);

    const hasHero = location.pathname === '/' || location.pathname === '/home';
    const isAuthRoute = location.pathname === '/login' || location.pathname === '/register';
    const hideOnMobile = isNavbarHiddenBelowMd(location.pathname);
    const navVisibilityClass = getNavbarVisibilityClass(location.pathname);
    const hideBottomNav = isBottomNavHidden(location.pathname);

    useEffect(() => {
        const updateAnnouncementVisibility = () => setAnnouncementVisible(window.scrollY <= 4);
        updateAnnouncementVisibility();
        window.addEventListener("scroll", updateAnnouncementVisibility, { passive: true });
        return () => window.removeEventListener("scroll", updateAnnouncementVisibility);
    }, []);

    if (isApp) {
        if (showWelcome && hasHero) {
            return (
                <AppWelcome
                    onGetStarted={() => {
                        completeWelcome();
                        navigate('/');
                    }}
                    onLogin={() => {
                        completeWelcome();
                        navigate('/login');
                    }}
                />
            );
        }

        return (
            <div className="min-h-[100dvh]  flex flex-col ">
                <div className={`flex-1 min-h-[100dvh] ${hideBottomNav ? "" : "pb-16"}`}>
                    <Outlet context={{ mode, setMode, isApp, hideBottomNav, hideOnMobile }} />
                </div>
                {!hideBottomNav && <BottomNav />}
                <LocationPermissionPrompt />
                <AiModeModal isOpen={mode === "ai"} onClose={() => setMode("collapsed")} />
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full overflow-x-clip flex flex-col">
            <div className="h-7 shrink-0 bg-primary-bleach px-4 text-center text-xs leading-7 text-primary-brown">
                Meet the new way to discover property
            </div>
            <Navbar mode={mode} setMode={setMode} hasHero={hasHero} hideOnMobile={hideOnMobile} visibilityClass={navVisibilityClass} announcementVisible={announcementVisible} />
            <div className="flex-1 w-full">
                <Outlet context={{ mode, setMode, isApp, hideBottomNav, hideOnMobile }} />
            </div>
            {!isAuthRoute && <Footer />}
            <LocationPermissionPrompt />
            <AiModeModal isOpen={mode === "ai"} onClose={() => setMode("collapsed")} />
        </div>
    );
};

export default MainLayout;
