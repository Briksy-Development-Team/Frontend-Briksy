import { useEffect, useRef, type ReactNode } from "react";
import { MenuComponent } from "../../../../../../../_metronic/assets/ts/components";

type Props = {
  icon: ReactNode;
  label: string;
  title?: string;
  badge?: string;
  triggerActive?: boolean;
  triggerBadge?: number | string;
  onReset: () => void;
  onApply: () => void;
  children: ReactNode;
  className?: string;
  placement?: string;
};

export const Switch = ({ checked, label, onChange }: { checked: boolean; label: string; onChange: () => void }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    className={`briksy-switch${checked ? " is-on" : ""}`}
    onClick={onChange}
  >
    <span className="briksy-switch-thumb" />
  </button>
);

export const PopoverSearch = ({
  value,
  onChange,
  placeholder,
  actionLabel,
  onAction,
  meta,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  actionLabel: string;
  onAction: () => void;
  meta?: string;
}) => (
  <div className="briksy-col-subbar">
    <div className="briksy-col-search">
      <span className="briksy-col-search-icon" aria-hidden="true">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </span>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </div>
    <div className="briksy-col-meta">
      <button type="button" className="briksy-col-showall" onClick={onAction}>{actionLabel}</button>
      {meta && <span>{meta}</span>}
    </div>
  </div>
);

export const PopoverMenu = ({
  icon,
  label,
  title = label,
  badge,
  triggerActive,
  triggerBadge,
  onReset,
  onApply,
  children,
  className,
  placement = "bottom-end",
}: Props) => {
  const triggerRef = useRef<HTMLButtonElement>(null);

  // ponytail: re-init Metronic menu once on mount; assumes dynamic items don't alter trigger DOM
  useEffect(() => {
    setTimeout(() => MenuComponent.reinitialization(), 0);
  }, []);

  const close = () => triggerRef.current?.click();

  return (
    <div className="position-relative">
      <button
        ref={triggerRef}
        type="button"
        className={`briksy-pill-btn${triggerActive ? " briksy-pill-btn--active" : ""}`}
        data-kt-menu-trigger="click"
        data-kt-menu-placement={placement}
      >
        {icon}
        <span>{label}</span>
        {triggerBadge !== undefined && <span className="badge bg-secondary ms-1">{triggerBadge}</span>}
      </button>

      <div className={`menu menu-sub menu-sub-dropdown briksy-popover-panel${className ? ` ${className}` : ""}`} data-kt-menu="true">
        <div className="briksy-popover-header">
          <span className="briksy-popover-title">
            {icon}
            {title}
          </span>
          {badge && <span className="briksy-popover-pill">{badge}</span>}
        </div>

        {children}

        <div className="briksy-popover-footer">
          <button type="button" className="briksy-popover-btn-reset" onClick={() => { onReset(); close(); }}>
            Reset
          </button>
          <button type="button" className="briksy-popover-btn-apply" onClick={() => { onApply(); close(); }}>
            Apply
          </button>
        </div>
      </div>
    </div>
  );
};
