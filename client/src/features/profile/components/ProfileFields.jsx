import SharedInput from "../../../shared/components/Input";
import Button from "../../../shared/components/Button";

export { PROFILE_OPTIONS } from "../data/profileOptions";
export { DatePicker } from "./DatePicker";
export { MonthPicker } from "./MonthPicker";
export { default as Select } from "../../../shared/components/Select";
export {
  RepeatableCard,
  AddMoreButton,
} from "../../../shared/components/RepeatableSection";

export function Label({ children, required, hint }) {
  return (
    <p
      className="text-[12px] font-medium mb-1.5"
      style={{ color: "rgba(255,255,255,0.55)" }}
    >
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
      {hint && (
        <span
          className="text-[11px] font-normal ml-1.5"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          {hint}
        </span>
      )}
    </p>
  );
}

export function Input(props) {
  return <SharedInput variant="profile" {...props} />;
}

export function Textarea({
  placeholder,
  value = "",
  onChange,
  rows = 4,
  maxLength,
  error = false,
}) {
  return (
    <textarea
      rows={rows}
      maxLength={maxLength}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full px-4 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none resize-y
                 transition-all duration-200 focus:ring-2 focus:ring-white/20"
      style={{
        background: "rgba(255,255,255,0.05)",
        border: error
          ? "1px solid #ef4444"
          : "1px solid rgba(255,255,255,0.1)",
      }}
    />
  );
}

export function Checkbox({ label, checked = false, onChange }) {
  return (
    <label
      className="inline-flex items-center gap-2.5 text-[13px] cursor-pointer select-none"
      style={{ color: "rgba(255,255,255,0.6)" }}
    >
      <input
        type="checkbox"
        checked={Boolean(checked)}
        onChange={onChange}
        className="w-4 h-4 rounded accent-white cursor-pointer"
      />
      <span>{label}</span>
    </label>
  );
}

export function SectionTitle({ children, sub }) {
  return (
    <div className="mb-4">
      <h3 className="text-white font-semibold text-[15px]">{children}</h3>
      {sub && (
        <p
          className="text-[12px] mt-0.5"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

export function Divider() {
  return <div style={{ height: 1, background: "rgba(255,255,255,0.06)" }} />;
}

export function SaveButton({
  onClick,
  label = "Save Changes",
  loading = false,
  disabled = false,
}) {
  return (
    <div className="flex justify-end pt-2 pb-2">
      <Button variant="save" onClick={onClick} loading={loading} disabled={disabled}>
        {loading ? "Saving..." : label}
      </Button>
    </div>
  );
}
