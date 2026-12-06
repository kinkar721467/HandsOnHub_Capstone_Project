const hasText = (v) => String(v ?? "").trim().length > 0;

/**
 * Merges a parsed CV draft into the user's current profile.
 * Never overwrites existing filled values and never writes empty values over filled ones.
 */
export function mergeParsedResumeIntoProfile(prev, parsed) {
  const nextBasic = { ...(prev.basic ?? {}) };
  for (const [k, v] of Object.entries(parsed.basic ?? {})) {
    if (typeof v === "boolean") {
      if (v && !nextBasic[k]) nextBasic[k] = true;
    } else if (!hasText(nextBasic[k]) && hasText(v)) {
      nextBasic[k] = v;
    }
  }

  const nextSkills = { ...(prev.skills ?? {}) };
  for (const [k, v] of Object.entries(parsed.skills ?? {})) {
    if (!hasText(nextSkills[k]) && hasText(v)) {
      nextSkills[k] = v;
    }
  }

  const nextRes = { ...(prev.res ?? {}) };
  for (const [k, v] of Object.entries(parsed.res ?? {})) {
    if (!hasText(nextRes[k]) && hasText(v)) {
      nextRes[k] = v;
    }
  }

  const nextPlat = { ...(prev.plat ?? {}) };
  for (const [k, v] of Object.entries(parsed.plat ?? {})) {
    if (!hasText(nextPlat[k]) && v !== undefined && v !== "" && v !== false) {
      nextPlat[k] = v;
    }
  }

  const hasAnyFilledItem = (list) =>
    Array.isArray(list) &&
    list.some(
      (item) =>
        item && Object.values(item).some((val) => val !== "" && val !== false && val != null)
    );

  const mergeList = (parsedList, prevList) => {
    if (hasAnyFilledItem(prevList)) {
      return prevList;
    }
    if (hasAnyFilledItem(parsedList)) {
      return parsedList.filter((item) =>
        item && Object.values(item).some((val) => val !== "" && val !== false && val != null)
      );
    }
    return Array.isArray(prevList) && prevList.length > 0 ? prevList : [{}];
  };

  return {
    ...prev,
    type: prev.type || parsed.type || "Student",
    basic: nextBasic,
    edu: mergeList(parsed.edu, prev.edu),
    skills: nextSkills,
    bio: hasText(prev.bio) ? prev.bio : hasText(parsed.bio) ? parsed.bio : "",
    certs: mergeList(parsed.certs, prev.certs),
    work: mergeList(parsed.work, prev.work),
    train: mergeList(parsed.train, prev.train),
    proj: mergeList(parsed.proj, prev.proj),
    ach: mergeList(parsed.ach, prev.ach),
    res: nextRes,
    plat: nextPlat,
    acct: prev.acct ?? {},
  };
}

const TAB_LABELS = {
  basic: "Basic Information",
  education: "Education",
  resume: "Resume",
  platform: "Platform",
};

const AUDIT_ITEMS = [
  { key: "basic.fullName", label: "Full Name", tabId: "basic", weight: 10, required: true, check: (p) => hasText(p?.basic?.fullName) },
  { key: "basic.phone", label: "Phone Number", tabId: "basic", weight: 5, required: true, check: (p) => hasText(p?.basic?.phone) },
  { key: "basic.country", label: "Country", tabId: "basic", weight: 5, required: true, check: (p) => hasText(p?.basic?.country) },
  { key: "basic.state", label: "State", tabId: "basic", weight: 5, required: true, check: (p) => hasText(p?.basic?.state) },
  { key: "basic.city", label: "City", tabId: "basic", weight: 5, required: true, check: (p) => hasText(p?.basic?.city) },
  { key: "basic.looking", label: "Looking For", tabId: "basic", weight: 5, required: true, forType: "Student", check: (p) => hasText(p?.basic?.looking) },
  { key: "basic.roles", label: "Preferred Roles", tabId: "basic", weight: 5, forType: "Student", check: (p) => hasText(p?.basic?.roles) },
  { key: "basic.title", label: "Current Job Title", tabId: "basic", weight: 5, required: true, forType: "Working Professional", check: (p) => hasText(p?.basic?.title) },
  { key: "basic.company", label: "Current Company", tabId: "basic", weight: 5, required: true, forType: "Working Professional", check: (p) => hasText(p?.basic?.company) },
  { key: "basic.exp", label: "Total Experience", tabId: "basic", weight: 5, required: true, forType: "Working Professional", check: (p) => hasText(p?.basic?.exp) },
  {
    key: "edu.level",
    label: "Education Level",
    tabId: "education",
    weight: 10,
    required: true,
    check: (p) => {
      const list = p?.education ?? p?.edu ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.level));
    },
  },
  {
    key: "edu.inst",
    label: "Institution Name",
    tabId: "education",
    weight: 10,
    required: true,
    check: (p) => {
      const list = p?.education ?? p?.edu ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.inst));
    },
  },
  {
    key: "skills.any",
    label: "Technical Skills",
    tabId: "education",
    weight: 10,
    check: (p) =>
      hasText(p?.skills?.langs) ||
      hasText(p?.skills?.fw) ||
      hasText(p?.skills?.tools),
  },
  { key: "bio", label: "Bio / About Me", tabId: "education", weight: 5, check: (p) => hasText(p?.bio) },
  {
    key: "certs",
    label: "Certifications",
    tabId: "education",
    weight: 5,
    check: (p) => {
      const list = p?.certifications ?? p?.certs ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.name));
    },
  },
  {
    key: "train",
    label: "Training / Internship",
    tabId: "resume",
    weight: 5,
    forType: "Student",
    check: (p) => {
      const list = p?.trainings ?? p?.train ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.org));
    },
  },
  {
    key: "work",
    label: "Work Experience",
    tabId: "resume",
    weight: 5,
    forType: "Working Professional",
    check: (p) =>
      Array.isArray(p?.work) &&
      p.work.some((item) => hasText(item?.company) && hasText(item?.title)),
  },
  {
    key: "proj",
    label: "Projects",
    tabId: "resume",
    weight: 10,
    check: (p) => {
      const list = p?.projects ?? p?.proj ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.title));
    },
  },
  {
    key: "ach",
    label: "Achievements",
    tabId: "resume",
    weight: 5,
    check: (p) => {
      const list = p?.achievements ?? p?.ach ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.title));
    },
  },
  {
    key: "links.linkedin",
    label: "LinkedIn URL",
    tabId: "resume",
    weight: 5,
    check: (p) => hasText(p?.links?.linkedin ?? p?.res?.linkedin),
  },
  {
    key: "links.github",
    label: "GitHub Handle",
    tabId: "platform",
    weight: 5,
    check: (p) => hasText(p?.platforms?.github ?? p?.plat?.github),
  },
];

/**
 * Computes live profile completeness directly from current client profile state
 * (including unsaved CV auto-fill drafts and live form edits).
 */
export function computeLocalProfileAudit(profile) {
  const profileType =
    profile?.type === "Working Professional" ? "Working Professional" : "Student";

  const applicable = AUDIT_ITEMS.filter(
    (item) => !item.forType || item.forType === profileType
  );

  let totalWeight = 0;
  let filledWeight = 0;
  const filledFields = [];
  const missingFields = [];
  const missingByTab = {};

  for (const item of applicable) {
    totalWeight += item.weight;
    if (item.check(profile)) {
      filledWeight += item.weight;
      filledFields.push({
        key: item.key,
        label: item.label,
        tabId: item.tabId,
        tabLabel: TAB_LABELS[item.tabId] || "Profile",
      });
    } else {
      missingFields.push({
        key: item.key,
        label: item.label,
        tabId: item.tabId,
        tabLabel: TAB_LABELS[item.tabId] || "Profile",
        required: Boolean(item.required),
      });
      missingByTab[item.tabId] = (missingByTab[item.tabId] || 0) + 1;
    }
  }

  return {
    total: applicable.length,
    filledFields,
    missingFields,
    missingByTab,
    percent: totalWeight > 0 ? Math.round((filledWeight / totalWeight) * 100) : 0,
  };
}
