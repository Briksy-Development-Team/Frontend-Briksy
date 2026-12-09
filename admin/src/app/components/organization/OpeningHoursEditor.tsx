import type { ChangeEvent } from "react";

export type OpeningInterval = { open: string; close: string };
export type OpeningHours = Record<string, { closed?: boolean; intervals?: OpeningInterval[] }>;

const DAYS = [
  ["monday", "Monday"], ["tuesday", "Tuesday"], ["wednesday", "Wednesday"],
  ["thursday", "Thursday"], ["friday", "Friday"], ["saturday", "Saturday"], ["sunday", "Sunday"],
] as const;

const emptyInterval = (): OpeningInterval => ({ open: "09:00", close: "17:00" });

export default function OpeningHoursEditor({ value, onChange }: { value?: OpeningHours | null; onChange: (value: OpeningHours | null) => void }) {
  const hours = value ?? {};

  const updateDay = (day: string, next: OpeningHours[string] | null) => {
    const nextHours = { ...hours };
    if (next === null) delete nextHours[day];
    else nextHours[day] = next;
    onChange(Object.keys(nextHours).length ? nextHours : null);
  };

  const updateInterval = (day: string, index: number, key: keyof OpeningInterval, event: ChangeEvent<HTMLInputElement>) => {
    const current = hours[day] ?? { intervals: [emptyInterval()] };
    const intervals = [...(current.intervals ?? [emptyInterval()])];
    intervals[index] = { ...intervals[index], [key]: event.target.value };
    updateDay(day, { closed: false, intervals });
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="text-muted fs-7">Leave a day unconfigured to keep opening hours optional. Add a second interval for split schedules.</div>
      {DAYS.map(([day, label]) => {
        const current = hours[day];
        const closed = current?.closed === true;
        const intervals = current?.intervals?.length ? current.intervals : [];
        return (
          <div className="border rounded p-4" key={day}>
            <div className="d-flex align-items-center justify-content-between gap-3 mb-3">
              <strong>{label}</strong>
              <div className="d-flex align-items-center gap-3">
                <label className="form-check form-check-sm mb-0">
                  <input className="form-check-input" type="checkbox" checked={closed} onChange={(event) => updateDay(day, event.target.checked ? { closed: true, intervals: [] } : { closed: false, intervals: [emptyInterval()] })} />
                  <span className="form-check-label">Closed</span>
                </label>
                <button type="button" className="btn btn-sm btn-light" onClick={() => updateDay(day, null)}>Clear</button>
              </div>
            </div>
            {!closed && !intervals.length && <div className="text-muted fs-7 mb-2">Not configured</div>}
            {!closed && intervals.map((interval, index) => (
              <div className="d-flex align-items-end gap-3 mb-2" key={`${day}-${index}`}>
                <div className="flex-grow-1"><label className="form-label mb-1">Opens</label><input className="form-control form-control-solid" type="time" value={interval.open} onChange={(event) => updateInterval(day, index, "open", event)} /></div>
                <div className="flex-grow-1"><label className="form-label mb-1">Closes</label><input className="form-control form-control-solid" type="time" value={interval.close} onChange={(event) => updateInterval(day, index, "close", event)} /></div>
                {intervals.length > 1 && <button type="button" className="btn btn-sm btn-light" onClick={() => updateDay(day, { closed: false, intervals: intervals.filter((_, itemIndex) => itemIndex !== index) })}>Remove</button>}
              </div>
            ))}
            {!closed && intervals.length < 4 && <button type="button" className="btn btn-sm btn-light-primary" onClick={() => updateDay(day, { closed: false, intervals: [...intervals, emptyInterval()] })}>{intervals.length ? "Add interval" : "Configure hours"}</button>}
          </div>
        );
      })}
    </div>
  );
}
