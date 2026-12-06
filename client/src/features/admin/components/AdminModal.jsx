import { useEffect, useState } from "react";
import Modal from "../../../shared/components/Modal";
import Button from "../../../shared/components/Button";

export default function AdminModal({ open, title, fields, onClose, onSave }) {
  const [values, setValues] = useState([]);

  useEffect(() => {
    if (open) {
      setValues(fields.map((f) => (f.options ? f.options[0] : "")));
    }
  }, [open, fields]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = values.map((v) => String(v).trim());
    if (!trimmed[0]) return;
    onSave(trimmed);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={title} as="form" onSubmit={handleSubmit}>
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
        <Button variant="admin-ghost" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="admin">
          Save
        </Button>
      </div>
    </Modal>
  );
}
