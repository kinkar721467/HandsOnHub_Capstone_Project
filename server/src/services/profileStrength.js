import mongoose from "mongoose";
import profileModel from "../models/profile.model.js";

const hasText = (v) => String(v ?? "").trim().length > 0;

const TAB_LABELS = {
  basic: "Basic Information",
  education: "Education",
  resume: "Resume",
  platform: "Platform",
};

/**
 * Single configuration table for profile strength weights and missing-item metadata.
 * Adjust weights here without touching calculation logic.
 */
export const PROFILE_STRENGTH_CONFIG = [
  {
    key: "basic.fullName",
    label: "Full Name",
    section: "basic",
    tabId: "basic",
    weight: 10,
    check: (p) => hasText(p?.basic?.fullName),
  },
  {
    key: "basic.phone",
    label: "Phone Number",
    section: "basic",
    tabId: "basic",
    weight: 5,
    check: (p) => hasText(p?.basic?.phone),
  },
  {
    key: "basic.country",
    label: "Country",
    section: "basic",
    tabId: "basic",
    weight: 5,
    check: (p) => hasText(p?.basic?.country),
  },
  {
    key: "basic.state",
    label: "State",
    section: "basic",
    tabId: "basic",
    weight: 5,
    check: (p) => hasText(p?.basic?.state),
  },
  {
    key: "basic.city",
    label: "City",
    section: "basic",
    tabId: "basic",
    weight: 5,
    check: (p) => hasText(p?.basic?.city),
  },
  {
    key: "basic.looking",
    label: "Looking For",
    section: "basic",
    tabId: "basic",
    weight: 5,
    forType: "Student",
    check: (p) => hasText(p?.basic?.looking),
  },
  {
    key: "basic.roles",
    label: "Preferred Roles",
    section: "basic",
    tabId: "basic",
    weight: 5,
    forType: "Student",
    check: (p) => hasText(p?.basic?.roles),
  },
  {
    key: "basic.title",
    label: "Current Job Title",
    section: "basic",
    tabId: "basic",
    weight: 5,
    forType: "Working Professional",
    check: (p) => hasText(p?.basic?.title),
  },
  {
    key: "basic.company",
    label: "Current Company",
    section: "basic",
    tabId: "basic",
    weight: 5,
    forType: "Working Professional",
    check: (p) => hasText(p?.basic?.company),
  },
  {
    key: "basic.exp",
    label: "Total Experience",
    section: "basic",
    tabId: "basic",
    weight: 5,
    forType: "Working Professional",
    check: (p) => hasText(p?.basic?.exp),
  },
  {
    key: "edu.level",
    label: "Education Level",
    section: "education",
    tabId: "education",
    weight: 10,
    check: (p) => {
      const list = p?.education ?? p?.edu ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.level));
    },
  },
  {
    key: "edu.inst",
    label: "Institution Name",
    section: "education",
    tabId: "education",
    weight: 10,
    check: (p) => {
      const list = p?.education ?? p?.edu ?? [];
      return Array.isArray(list) && list.some((item) => hasText(item?.inst));
    },
  },
  {
    key: "skills.any",
    label: "Technical Skills",
    section: "skills",
    tabId: "education",
    weight: 10,
    check: (p) =>
      hasText(p?.skills?.langs) ||
      hasText(p?.skills?.fw) ||
      hasText(p?.skills?.tools),
  },
  {
    key: "bio",
    label: "Bio / About Me",
    section: "bio",
    tabId: "education",
    weight: 5,
    check: (p) => hasText(p?.bio),
  },
  {
    key: "certs",
    label: "Certifications",
    section: "certifications",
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
    section: "trainings",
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
    section: "work",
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
    section: "projects",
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
    section: "achievements",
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
    section: "links",
    tabId: "resume",
    weight: 5,
    check: (p) => hasText(p?.links?.linkedin ?? p?.res?.linkedin),
  },
  {
    key: "links.github",
    label: "GitHub Handle",
    section: "links",
    tabId: "platform",
    weight: 5,
    check: (p) => hasText(p?.platforms?.github ?? p?.plat?.github),
  },
];

/**
 * Computes profile strength from an already-loaded profile document,
 * or fetches it once if a userId is passed (e.g. GET /api/profile/strength).
 */
export async function computeProfileStrength(profileOrUserId) {
  let profile = profileOrUserId;

  const isIdInput =
    typeof profileOrUserId === "string" ||
    profileOrUserId instanceof mongoose.Types.ObjectId;

  if (isIdInput) {
    profile = await profileModel.findOne({ userId: profileOrUserId }).lean();
  }

  const profileType =
    profile?.type === "Working Professional" ? "Working Professional" : "Student";

  const applicable = PROFILE_STRENGTH_CONFIG.filter(
    (item) => !item.forType || item.forType === profileType
  );

  let totalWeight = 0;
  let filledWeight = 0;
  let filled = 0;
  const missing = [];
  const missingByTab = {};

  for (const item of applicable) {
    totalWeight += item.weight;
    const isFilled = Boolean(item.check(profile));
    if (isFilled) {
      filledWeight += item.weight;
      filled += 1;
    } else {
      missing.push({
        key: item.key,
        label: item.label,
        section: item.section,
        tabId: item.tabId,
        tabLabel: TAB_LABELS[item.tabId] || "Profile",
      });
      missingByTab[item.tabId] = (missingByTab[item.tabId] || 0) + 1;
    }
  }

  const percentage =
    totalWeight > 0 ? Math.round((filledWeight / totalWeight) * 100) : 0;

  return {
    percentage,
    missing,
    missingByTab,
    total: applicable.length,
    filled,
  };
}
