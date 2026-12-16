import { AUSTRALIAN_STATES } from "../../utils/australianState";

type Props = {
  value?: string | null;
  onChange: (value: string) => void;
  label?: string;
  required?: boolean;
  disabled?: boolean;
  id?: string;
  className?: string;
};

export const AustralianStateSelect = ({ value = "", onChange, label = "State / Territory", required = false, disabled = false, id, className = "form-select form-select-solid" }: Props) => (
  <div className="fv-row">
    <label className={`${required ? "required " : ""}form-label`} htmlFor={id}>{label}</label>
    <select id={id} className={className} value={value ?? ""} onChange={(event) => onChange(event.target.value)} required={required} disabled={disabled}>
      <option value="">Select State or Territory</option>
      {AUSTRALIAN_STATES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
    </select>
  </div>
);
