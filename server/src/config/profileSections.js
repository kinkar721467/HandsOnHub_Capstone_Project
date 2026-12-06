import {
  achievementsSectionSchema,
  basicSectionSchema,
  bioSectionSchema,
  certificationsSectionSchema,
  educationSectionSchema,
  linksSectionSchema,
  privacySectionSchema,
  projectsSectionSchema,
  skillsSectionSchema,
  trainingsSectionSchema,
  workSectionSchema,
} from "../schemas/profile.schema.js";

/**
 * Config-driven table for profile sections.
 * Maps API section names & payloads to the structured MongoDB Profile fields.
 */
export const PROFILE_SECTIONS = {
  basic: {
    schema: basicSectionSchema,
    extract: (doc) => ({
      type: doc?.type || "Student",
      basic: doc?.basic || {},
    }),
    toSet: (payload) => {
      const updates = {};
      if (payload.type !== undefined) updates.type = payload.type;
      for (const [k, v] of Object.entries(payload.basic || {})) {
        updates[`basic.${k}`] = v;
      }
      return updates;
    },
  },
  education: {
    schema: educationSectionSchema,
    extract: (doc) => {
      const list = doc?.education ?? doc?.edu ?? [];
      return { edu: Array.isArray(list) ? list : [] };
    },
    toSet: (payload) => ({ education: payload.edu }),
  },
  skills: {
    schema: skillsSectionSchema,
    extract: (doc) => ({
      skills: doc?.skills || {},
    }),
    toSet: (payload) => {
      const updates = {};
      for (const [k, v] of Object.entries(payload.skills || {})) {
        updates[`skills.${k}`] = v;
      }
      return updates;
    },
  },
  bio: {
    schema: bioSectionSchema,
    extract: (doc) => ({
      bio: doc?.bio || "",
    }),
    toSet: (payload) => ({ bio: payload.bio }),
  },
  certifications: {
    schema: certificationsSectionSchema,
    extract: (doc) => {
      const list = doc?.certifications ?? doc?.certs ?? [];
      return { certs: Array.isArray(list) ? list : [] };
    },
    toSet: (payload) => ({ certifications: payload.certs }),
  },
  work: {
    schema: workSectionSchema,
    extract: (doc) => {
      const list = doc?.work ?? [];
      return { work: Array.isArray(list) ? list : [] };
    },
    toSet: (payload) => ({ work: payload.work }),
  },
  trainings: {
    schema: trainingsSectionSchema,
    extract: (doc) => {
      const list = doc?.trainings ?? doc?.train ?? [];
      return { train: Array.isArray(list) ? list : [] };
    },
    toSet: (payload) => ({ trainings: payload.train }),
  },
  projects: {
    schema: projectsSectionSchema,
    extract: (doc) => {
      const list = doc?.projects ?? doc?.proj ?? [];
      return { proj: Array.isArray(list) ? list : [] };
    },
    toSet: (payload) => ({ projects: payload.proj }),
  },
  achievements: {
    schema: achievementsSectionSchema,
    extract: (doc) => {
      const list = doc?.achievements ?? doc?.ach ?? [];
      return { ach: Array.isArray(list) ? list : [] };
    },
    toSet: (payload) => ({ achievements: payload.ach }),
  },
  links: {
    schema: linksSectionSchema,
    extract: (doc) => ({
      res: {
        linkedin: doc?.links?.linkedin ?? doc?.res?.linkedin ?? "",
        portfolio: doc?.links?.portfolio ?? doc?.res?.portfolio ?? "",
        file: doc?.cv?.fileName || doc?.res?.file || "",
      },
      plat: doc?.platforms ?? doc?.plat ?? {},
    }),
    toSet: (payload) => {
      const updates = {};
      if (payload.res) {
        if (payload.res.linkedin !== undefined) updates["links.linkedin"] = payload.res.linkedin;
        if (payload.res.portfolio !== undefined) updates["links.portfolio"] = payload.res.portfolio;
      }
      if (payload.plat) {
        for (const [k, v] of Object.entries(payload.plat)) {
          updates[`platforms.${k}`] = v;
        }
      }
      return updates;
    },
  },
  privacy: {
    schema: privacySectionSchema,
    extract: (doc) => {
      const ps = doc?.privacy || doc?.privacy_settings || {};
      const sec = ps.sections || {};
      return {
        isPublic: Boolean(ps.isPublic ?? doc?.isPublic ?? false),
        showEmail: Boolean(ps.showEmail ?? false),
        showPhone: Boolean(ps.showPhone ?? false),
        showDob: Boolean(ps.showDob ?? false),
        showLocation: ps.showLocation !== undefined ? Boolean(ps.showLocation) : true,
        leaderboardOptIn: Boolean(ps.leaderboardOptIn ?? false),
        sections: {
          education: sec.education !== undefined ? Boolean(sec.education) : true,
          skills: sec.skills !== undefined ? Boolean(sec.skills) : true,
          bio: sec.bio !== undefined ? Boolean(sec.bio) : true,
          certifications: sec.certifications !== undefined ? Boolean(sec.certifications) : true,
          trainings: sec.trainings !== undefined ? Boolean(sec.trainings) : true,
          projects: sec.projects !== undefined ? Boolean(sec.projects) : true,
          achievements: sec.achievements !== undefined ? Boolean(sec.achievements) : true,
          links: sec.links !== undefined ? Boolean(sec.links) : true,
          platforms: sec.platforms !== undefined ? Boolean(sec.platforms) : true,
        },
      };
    },
    toSet: (payload) => {
      const updates = {};
      for (const key of [
        "isPublic",
        "showEmail",
        "showPhone",
        "showDob",
        "showLocation",
        "leaderboardOptIn",
      ]) {
        if (payload[key] !== undefined) {
          updates[`privacy.${key}`] = payload[key];
        }
      }
      if (payload.sections) {
        for (const [secKey, val] of Object.entries(payload.sections)) {
          if (val !== undefined) {
            updates[`privacy.sections.${secKey}`] = val;
          }
        }
      }
      return updates;
    },
  },
};
