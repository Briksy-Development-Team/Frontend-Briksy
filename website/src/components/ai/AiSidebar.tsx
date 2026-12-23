/**
 * AiSidebar.tsx — Exact Figma-matched lean sidebar for Briksy AI.
 * ponytail: collapses cleanly with zero-width transition matching Figma #4847:24283.
 */
import { useEffect, useState } from "react";
import {
  Check,
  History,
  MoreHorizontal,
  PanelLeftClose,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import type { AuthUser } from "../../auth/auth.types";
import type { ChatMessageItem } from "./ChatMessage";
import { SafeImage } from "../custom/SafeImage";

export interface ChatSession {
  id: string;
  title: string;
  pinned?: boolean;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessageItem[];
}

interface Props {
  user: AuthUser | null;
  onLogin: () => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onTogglePin: (id: string) => void;
  onRenameSession: (id: string, newTitle: string) => void;
  onDeleteSession: (id: string) => void;
  onRequestDelete?: (session: ChatSession) => void;
}

function groupSessions(sessions: ChatSession[]) {
  const startOfToday = new Date().setHours(0, 0, 0, 0);
  const startOfYesterday = startOfToday - 86400000;
  const startOf7Days = startOfToday - 7 * 86400000;

  return {
    today: sessions.filter((s) => (s.updatedAt || s.createdAt) >= startOfToday),
    yesterday: sessions.filter((s) => {
      const t = s.updatedAt || s.createdAt;
      return t >= startOfYesterday && t < startOfToday;
    }),
    previous7Days: sessions.filter((s) => {
      const t = s.updatedAt || s.createdAt;
      return t >= startOf7Days && t < startOfYesterday;
    }),
    older: sessions.filter((s) => (s.updatedAt || s.createdAt) < startOf7Days),
  };
}

export default function AiSidebar({
  user,
  onLogin,
  sessions,
  activeSessionId,
  isOpen,
  onClose,
  onNewChat,
  onSelectSession,
  onTogglePin,
  onRenameSession,
  onDeleteSession,
  onRequestDelete,
}: Props) {
  const userName = user?.name || user?.display_name || "";
  const initials = userName.split(/\s+/).filter(Boolean).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  const pinned = sessions.filter((s) => s.pinned);
  const recents = sessions.filter((s) => !s.pinned);
  const { today, yesterday, previous7Days, older } = groupSessions(recents);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "n") {
        e.preventDefault();
        onNewChat();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onNewChat]);

  const select = (id: string) => {
    onSelectSession(id);
    if (typeof window !== "undefined" && window.innerWidth < 768) onClose();
  };

  const renderGroup = (label: string, items: ChatSession[], icon?: React.ReactNode) =>
    items.length > 0 && (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center gap-1.5 px-2.5 pt-3 pb-1 text-[12px] font-medium uppercase tracking-[0.1em] text-muted-brown">
          {icon}
          <span>{label}</span>
        </div>
        <ul className="flex flex-col gap-0.5">
          {items.map((s) => (
            <SessionItem
              key={s.id}
              session={s}
              isActive={s.id === activeSessionId}
              onSelect={() => select(s.id)}
              onTogglePin={() => onTogglePin(s.id)}
              onRename={(t) => onRenameSession(s.id, t)}
              onDelete={() => (onRequestDelete ? onRequestDelete(s) : onDeleteSession(s.id))}
            />
          ))}
        </ul>
      </div>
    );

  return (
    <>
      {isOpen && (
        <div onClick={onClose} className="absolute inset-0 z-20 bg-primary-brown/25 backdrop-blur-xs md:hidden" />
      )}

      <aside
        className={`z-30 flex flex-col font-helvetica transition-all duration-300 ease-in-out absolute inset-y-0 left-0 bg-cream shadow-2xl md:shadow-none md:static md:pointer-events-auto ${
          isOpen
            ? "translate-x-0 w-[272px] md:w-[272px] md:border-r md:border-soft-gray opacity-100"
            : "-translate-x-full pointer-events-none md:translate-x-0 md:w-0 md:border-0 md:opacity-0 overflow-hidden"
        }`}
      >
        <div className="flex h-full w-[272px] shrink-0 flex-col bg-cream">
          {/* Brand Row */}
          <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-soft-gray px-3.5">
            <div className="flex items-center gap-2 pl-1">
              <span className="text-[14px] font-medium leading-5 text-primary-brown">Briksy AI</span>
              <span className="rounded-full bg-primary-bleach px-2 py-0.5 text-[12px] font-medium leading-[1.5em] text-primary-brown">
                Beta
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Collapse sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-light-brown hover:bg-black/5 transition-colors cursor-pointer"
            >
              <PanelLeftClose size={16} strokeWidth={1.75} />
            </button>
          </div>

          {/* Recents Container */}
          <div className="flex flex-1 flex-col overflow-hidden p-3 gap-3">
            <button
              type="button"
              onClick={() => {
                onNewChat();
                if (typeof window !== "undefined" && window.innerWidth < 768) onClose();
              }}
              className="flex w-full items-center justify-between rounded-xl border border-soft-gray bg-white p-3 text-[14px] font-medium text-primary-brown shadow-2xs hover:border-primary-brown/30 hover:shadow-xs transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Plus size={18} className="text-primary-brown" strokeWidth={1.75} />
                <span>New chat</span>
              </span>
              <span className="text-[12px] font-medium text-primary-light-brown/60 tracking-wider">⌘N</span>
            </button>

            <div className="scrollbar-custom flex-1 overflow-y-auto">
              {sessions.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-soft-gray p-5 text-center gap-2 mt-1">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-primary-light-brown shadow-2xs">
                    <History size={18} strokeWidth={1.75} />
                  </div>
                  <p className="text-[14px] font-medium text-primary-brown">{user ? "No chats yet" : "Chat history"}</p>
                  <p className="text-[12px] leading-relaxed text-primary-light-brown">
                    {user ? "Your conversations will be saved here so you can pick up any search later." : "Log in to save your chats."}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-1 pb-2">
                  {renderGroup("Pinned", pinned, <Pin size={11} className="rotate-45" />)}
                  {renderGroup("TODAY", today)}
                  {renderGroup("YESTERDAY", yesterday)}
                  {renderGroup("PREVIOUS 7 DAYS", previous7Days)}
                  {renderGroup("OLDER", older)}
                </div>
              )}
            </div>
          </div>

          {/* User profile footer */}
          <div className="shrink-0 border-t border-soft-gray p-3">
            {user ? (
              <div className="flex items-center gap-2.5 p-1">
                {user.avatar_url ? (
                  <SafeImage size="small" src={user.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover border border-soft-gray" />
                ) : initials ? (
                  <div aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary-brown text-[13px] font-medium text-white shadow-2xs">
                    {initials}
                  </div>
                ) : null}
                <p className="truncate text-[14px] font-medium text-primary-brown">{userName}</p>
              </div>
            ) : (
              <button type="button" onClick={onLogin} className="w-full rounded-xl px-3 py-2 text-left text-[14px] font-medium text-primary-brown transition-colors hover:bg-white/60 cursor-pointer">
                Login
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}

function SessionItem({
  session,
  isActive,
  onSelect,
  onTogglePin,
  onRename,
  onDelete,
}: {
  session: ChatSession;
  isActive: boolean;
  onSelect: () => void;
  onTogglePin: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(session.title);
  const [menuOpen, setMenuOpen] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const saveRename = () => {
    const trimmed = title.trim();
    if (trimmed && trimmed !== session.title) onRename(trimmed);
    setEditing(false);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = `${window.location.origin}${window.location.pathname}?chat=${session.id}`;
    navigator.clipboard?.writeText(url);
    setCopiedShare(true);
    setTimeout(() => {
      setCopiedShare(false);
      setMenuOpen(false);
    }, 800);
  };

  if (editing) {
    return (
      <li className="relative px-1 py-0.5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveRename();
          }}
          className="flex w-full items-center justify-between gap-1.5 rounded-lg border-[1.5px] border-terracotta-warm bg-white px-2.5 py-1.5 shadow-2xs"
        >
          <input
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                setEditing(false);
                setTitle(session.title);
              }
            }}
            onBlur={saveRename}
            className="w-full min-w-0 bg-transparent text-[14px] leading-5 text-primary-brown outline-none"
          />
          <button
            type="submit"
            onMouseDown={(e) => {
              e.preventDefault();
              saveRename();
            }}
            aria-label="Confirm rename"
            className="flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[8px] bg-primary-bleach/40 hover:bg-primary-bleach text-primary-brown transition-colors cursor-pointer"
          >
            <Check size={14} strokeWidth={2.5} />
          </button>
        </form>
      </li>
    );
  }

  return (
    <li className="group relative">
      <button
        type="button"
        onClick={onSelect}
        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[14px] leading-5 tracking-[0.03em] transition-colors cursor-pointer hover:bg-primary-bleach/45 ${
          isActive || menuOpen ? "bg-primary-bleach/45 font-medium text-primary-brown" : "text-primary-brown"
        }`}
      >
        <span className="truncate pr-2">{session.title}</span>
        <span
          onClick={(e) => {
            e.stopPropagation();
            setMenuOpen((p) => !p);
          }}
          className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[8px] border border-soft-gray bg-white text-primary-brown shadow-2xs transition-opacity cursor-pointer ${
            isActive || menuOpen ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <MoreHorizontal size={14} />
        </span>
      </button>

      {menuOpen && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
          <div className="absolute right-0 top-full z-30 mt-1 w-[200px] rounded-xl border border-soft-gray bg-white p-1.5 shadow-xl flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onTogglePin(); }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-primary-brown hover:bg-cream transition-colors cursor-pointer"
            >
              {session.pinned ? <PinOff size={15} /> : <Pin size={15} className="rotate-45 text-primary-light-brown" />}
              <span>{session.pinned ? "Unpin" : "Pin to top"}</span>
            </button>
            <button
              type="button"
              onClick={() => { setMenuOpen(false); setEditing(true); }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-primary-brown hover:bg-cream transition-colors cursor-pointer"
            >
              <Pencil size={15} className="text-primary-light-brown" />
              <span>Rename</span>
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-primary-brown hover:bg-cream transition-colors cursor-pointer"
            >
              <Share2 size={15} className="text-primary-light-brown" />
              <span>{copiedShare ? "Link copied!" : "Share link"}</span>
            </button>
            <div className="my-1 border-t border-soft-gray" />
            <button
              type="button"
              onClick={() => { setMenuOpen(false); onDelete(); }}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] text-error hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
              <span>Delete</span>
            </button>
          </div>
        </>
      )}
    </li>
  );
}
