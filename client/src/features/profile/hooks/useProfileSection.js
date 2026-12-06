import { useState } from "react";

export function useProfileSection({ setProfile, saveSections, toast }) {
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const clearError = (key) => {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: false }));
    }
  };

  const updateListItem = (listKey, index, field) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setProfile((prev) => {
      const next = [...(prev[listKey] ?? [{}])];
      next[index] = { ...next[index], [field]: val };
      return { ...prev, [listKey]: next };
    });
    clearError(`${listKey}.${index}.${field}`);
  };

  const addListItem = (listKey) => {
    setProfile((prev) => ({
      ...prev,
      [listKey]: [...(prev[listKey] ?? [{}]), {}],
    }));
  };

  const removeListItem = (listKey, index) => {
    setProfile((prev) => ({
      ...prev,
      [listKey]: (prev[listKey] ?? [{}]).filter((_, i) => i !== index),
    }));
    setErrors((prev) => {
      const prefix = `${listKey}.`;
      const next = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!k.startsWith(prefix)) {
          next[k] = v;
          continue;
        }
        const rest = k.slice(prefix.length);
        const dotIdx = rest.indexOf(".");
        const itemIdx = Number(dotIdx === -1 ? rest : rest.slice(0, dotIdx));
        const field = dotIdx === -1 ? "" : rest.slice(dotIdx + 1);
        if (Number.isNaN(itemIdx) || itemIdx < index) {
          next[k] = v;
        } else if (itemIdx > index) {
          next[`${prefix}${itemIdx - 1}${field ? `.${field}` : ""}`] = v;
        }
      }
      return next;
    });
  };

  const validateAndSave = async (profile, collectErrors, sectionPayloads = null) => {
    if (saving) return false;
    const nextErrors = collectErrors();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fill the highlighted required fields");
      return false;
    }
    if (!sectionPayloads || !saveSections) return false;
    setSaving(true);
    try {
      return await saveSections(sectionPayloads, profile);
    } finally {
      setSaving(false);
    }
  };

  return {
    errors,
    setErrors,
    saving,
    clearError,
    updateListItem,
    addListItem,
    removeListItem,
    validateAndSave,
  };
}
