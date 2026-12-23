import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { storePendingFavoriteAction } from "../../auth/auth.intent";
import type { FavoriteType } from "../../api/seeker/seeker.api";

type AuthPromptToastProps = {
  isOpen: boolean;
  onClose: () => void;
  targetId?: string | number;
  targetType?: Exclude<FavoriteType, 'home_design'>;
};

export const AuthPromptToast: React.FC<AuthPromptToastProps> = ({
  isOpen,
  onClose,
  targetId,
  targetType = "property",
}) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      onClose();
    }, 10000);
    return () => clearTimeout(timer);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAuthRedirect = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (targetId) {
      storePendingFavoriteAction(String(targetId), window.location.pathname, targetType);
    }
    onClose();
    navigate(path);
  };

  return createPortal(
    <div
      role="alert"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      className="fixed top-6 right-6 z-[300] w-[calc(100%-3rem)] max-w-[400px] rounded-[24px] bg-primary-bleach p-6 text-primary-brown shadow-[0_12px_36px_rgba(0,0,0,0.18)] transition-all animate-in fade-in slide-in-from-top-4 duration-300 font-helvetica"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="text-[1.25rem] font-medium leading-snug tracking-[-0.2px] text-primary-brown">
          Save to Favorites
        </h2>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }}
          aria-label="Close notification"
          className="rounded-full p-1 text-muted-brown hover:bg-black/5 hover:text-primary-brown transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <p className="mt-3 text-[0.875rem] leading-relaxed text-primary-brown">
        Log in or register an account to save properties, manage favorites, and organize your collections.
      </p>

      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={(e) => handleAuthRedirect(e, "/register")}
          className="rounded-full text-[0.875rem] font-medium text-muted-brown hover:text-primary-brown transition-colors px-2 py-1"
        >
          Register
        </button>

        <button
          type="button"
          onClick={(e) => handleAuthRedirect(e, "/login")}
          className="rounded-full bg-primary-brown px-6 py-2.5 text-[0.875rem] font-medium text-cream hover:bg-primary-dark transition-all shadow-sm"
        >
          Log in
        </button>
      </div>
    </div>,
    document.body
  );
};

export default AuthPromptToast;
