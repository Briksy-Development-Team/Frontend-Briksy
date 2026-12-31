import { useMemo } from "react";

export const AUSTRALIAN_SERVICE_AREAS = ["Australia-wide", "Australian Capital Territory", "New South Wales", "Northern Territory", "Queensland", "South Australia", "Tasmania", "Victoria", "Western Australia"] as const;

const SUBURBS_BY_STATE: Record<string, string[]> = {
  "Australian Capital Territory": ["Canberra", "Belconnen", "Gungahlin", "Tuggeranong", "Woden Valley", "Weston Creek"],
  "New South Wales": ["Sydney", "Parramatta", "Bondi", "Chatswood", "Manly", "Newcastle", "Wollongong", "Penrith", "Cronulla"],
  "Northern Territory": ["Darwin", "Palmerston", "Alice Springs", "Katherine", "Tennant Creek"],
  "Queensland": ["Brisbane", "Gold Coast", "Sunshine Coast", "Cairns", "Toowoomba", "Townsville", "Ipswich", "Logan", "Mooloolaba"],
  "South Australia": ["Adelaide", "Glenelg", "Norwood", "Mawson Lakes", "Port Adelaide", "Salisbury", "Mount Gambier"],
  "Tasmania": ["Hobart", "Launceston", "Devonport", "Burnie", "Kingston"],
  "Victoria": ["Melbourne", "Geelong", "Ballarat", "Bendigo", "Richmond", "Brunswick", "Dandenong", "Southbank", "Werribee"],
  "Western Australia": ["Perth", "Fremantle", "Joondalup", "Mandurah", "Scarborough", "Osborne Park", "Rockingham", "Bunbury"],
};

type Props = { value: string; onChange: (value: string) => void; limit?: number | null; label?: string };
const splitAreas = (value: string) => value.split(",").map((item) => item.trim()).filter(Boolean);

export default function AustralianServiceAreaSelect({ value, onChange, limit = null, label = "Service Area" }: Props) {
  const selected = splitAreas(value);
  const selectedStates = selected.filter((item) => AUSTRALIAN_SERVICE_AREAS.includes(item as typeof AUSTRALIAN_SERVICE_AREAS[number]) && item !== "Australia-wide");
  const suburbs = useMemo(() => selectedStates.flatMap((state) => (SUBURBS_BY_STATE[state] ?? []).map((suburb) => `${suburb} — ${state}`)), [selectedStates.join("|")]);
  const add = (item: string) => {
    if (!item || selected.includes(item)) return;

    // Australia-wide is mutually exclusive with a specific state or suburb.
    // Replacing it here also keeps an existing legacy/default value from
    // blocking the state selector when a user edits the service.
    const next = item === "Australia-wide"
      ? [item]
      : [...selected.filter((area) => area !== "Australia-wide"), item];

    if (limit !== null && next.length > limit) return;
    onChange(next.join(", "));
  };
  const remove = (item: string) => onChange(selected.filter((area) => area !== item).join(", "));

  return <div>
    <label className="form-label">{label}</label>
    <div className="row g-3">
      <div className="col-md-6"><select className="form-select form-select-solid" value="" onChange={(event) => add(event.target.value)}><option value="">Select a state or territory</option>{AUSTRALIAN_SERVICE_AREAS.filter((area) => !selected.includes(area)).map((area) => <option value={area} key={area}>{area}</option>)}</select></div>
      <div className="col-md-6"><select className="form-select form-select-solid" value="" disabled={selectedStates.length === 0} onChange={(event) => add(event.target.value)}><option value="">{selectedStates.length ? "Select a suburb" : "Select a state first"}</option>{suburbs.filter((suburb) => !selected.includes(suburb)).map((suburb) => <option value={suburb} key={suburb}>{suburb}</option>)}</select></div>
    </div>
    {selected.length > 0 && <div className="d-flex flex-wrap gap-2 mt-3">{selected.map((area) => <span className="badge badge-light-primary d-inline-flex align-items-center gap-2" key={area}>{area}<button type="button" className="btn btn-link p-0 text-primary" aria-label={`Remove ${area}`} onClick={() => remove(area)}>×</button></span>)}</div>}
    <div className="text-muted fs-7 mt-1">Choose a state first, then select one or more suburbs within it.</div>
  </div>;
}
