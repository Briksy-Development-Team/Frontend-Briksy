type Props = {
  value: unknown;
  kind: "phone" | "email";
};

export default function InquiryContactAction({ value, kind }: Props) {
  const text = String(value ?? "").trim();
  if (!text) return <>—</>;
  const href = kind === "phone" ? `tel:${text.replace(/[^\d+]/g, "")}` : `mailto:${text}`;
  return (
    <div className="d-flex align-items-center gap-2 flex-wrap">
      <span>{text}</span>
      <a className="btn btn-sm btn-light-primary py-1 px-2" href={href}>
        {kind === "phone" ? "Call" : "Email"}
      </a>
    </div>
  );
}
