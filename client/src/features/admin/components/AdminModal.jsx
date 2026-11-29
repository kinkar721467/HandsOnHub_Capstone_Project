import { useEffect, useState } from "react";

export default function AdminModal({ open, title, fields, onClose, onSave }) {
  const [values, setValues] = useState([]);

  useEffect(() => {
    if (open) {
      setValues(fields.map((f) => (f.options ? f.options[0] : "")));
    }
  }, [open, fields]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = values.map((v) => String(v).trim());
    if (!trimmed[0]) return;
    onSave(trimmed);
    onClose();
  };

  return (
    <div
      className="ov"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        className="md"
        role="dialog"
        aria-label={title}
        onSubmit={handleSubmit}
      >
        <h3 style={{ fontSize: 17 }}>{title}</h3>
        {fields.map((f, i) => (
          <label key={f.label}>
            {f.label}
            {f.options ? (
              <select
                value={values[i] ?? f.options[0]}
                onChange={(e) =>
                  setValues((prev) =>
                    prev.map((v, idx) => (idx === i ? e.target.value : v))
                  )
                }
              >
                {f.options.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            ) : (
              <input
                value={values[i] ?? ""}
                placeholder={f.placeholder}
                required={i === 0}
                onChange={(e) =>
                  setValues((prev) =>
                    prev.map((v, idx) => (idx === i ? e.target.value : v))
                  )
                }
              />
            )}
          </label>
        ))}
        <div className="bar" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}
