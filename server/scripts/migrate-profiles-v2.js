import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import config from "../src/config/config.js";
import profileModel from "../src/models/profile.model.js";
import logger from "../src/utils/logger.js";

function cleanList(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item) =>
      item &&
      typeof item === "object" &&
      Object.values(item).some((v) => v !== "" && v !== false && v != null)
  );
}

/**
 * Migrates legacy v1 Profile documents to schemaVersion 2 without data loss.
 * Safe to run multiple times (idempotent) and supports dryRun mode.
 */
export async function migrateProfilesToV2({ dryRun = false } = {}) {
  const docs = await profileModel.collection.find({}).toArray();
  let migratedCount = 0;
  let skippedCount = 0;

  for (const doc of docs) {
    if ((doc.schemaVersion || 1) >= 2) {
      skippedCount += 1;
      continue;
    }

    const legacyPrivacy = doc.privacy_settings || doc.privacy || {};
    const legacySec = legacyPrivacy.sections || {};

    const nextDoc = {
      schemaVersion: 2,
      type: doc.type === "Working Professional" ? "Working Professional" : "Student",
      education: cleanList(doc.education ?? doc.edu),
      certifications: cleanList(doc.certifications ?? doc.certs),
      work: cleanList(doc.work),
      trainings: cleanList(doc.trainings ?? doc.train),
      projects: cleanList(doc.projects ?? doc.proj),
      achievements: cleanList(doc.achievements ?? doc.ach),
      links: {
        linkedin: doc.links?.linkedin ?? doc.res?.linkedin ?? "",
        portfolio: doc.links?.portfolio ?? doc.res?.portfolio ?? "",
      },
      platforms: {
        github: doc.platforms?.github ?? doc.plat?.github ?? "",
        leetcode: doc.platforms?.leetcode ?? doc.plat?.leetcode ?? "",
        codestudio: doc.platforms?.codestudio ?? doc.plat?.codestudio ?? "",
        gfg: doc.platforms?.gfg ?? doc.plat?.gfg ?? "",
        interviewbit: doc.platforms?.interviewbit ?? doc.plat?.interviewbit ?? "",
        codechef: doc.platforms?.codechef ?? doc.plat?.codechef ?? "",
        codeforces: doc.platforms?.codeforces ?? doc.plat?.codeforces ?? "",
        hackerrank: doc.platforms?.hackerrank ?? doc.plat?.hackerrank ?? "",
        atcoder: doc.platforms?.atcoder ?? doc.plat?.atcoder ?? "",
      },
      cv: {
        key: doc.cv?.key || "",
        fileName: doc.cv?.fileName || doc.cvFile?.fileName || doc.res?.file || "",
        size: doc.cv?.size || doc.cvFile?.size || 0,
        uploadedAt: doc.cv?.uploadedAt || doc.cvFile?.uploadedAt || null,
      },
      privacy: {
        isPublic: Boolean(legacyPrivacy.isPublic ?? doc.isPublic ?? false),
        showEmail: Boolean(legacyPrivacy.showEmail ?? false),
        showPhone: Boolean(legacyPrivacy.showPhone ?? false),
        showDob: Boolean(legacyPrivacy.showDob ?? false),
        showLocation:
          legacyPrivacy.showLocation !== undefined
            ? Boolean(legacyPrivacy.showLocation)
            : true,
        leaderboardOptIn: Boolean(legacyPrivacy.leaderboardOptIn ?? false),
        sections: {
          education: legacySec.education !== undefined ? Boolean(legacySec.education) : true,
          skills: legacySec.skills !== undefined ? Boolean(legacySec.skills) : true,
          bio: legacySec.bio !== undefined ? Boolean(legacySec.bio) : true,
          certifications:
            legacySec.certifications !== undefined ? Boolean(legacySec.certifications) : true,
          trainings: legacySec.trainings !== undefined ? Boolean(legacySec.trainings) : true,
          projects: legacySec.projects !== undefined ? Boolean(legacySec.projects) : true,
          achievements:
            legacySec.achievements !== undefined ? Boolean(legacySec.achievements) : true,
          links: legacySec.links !== undefined ? Boolean(legacySec.links) : true,
          platforms: legacySec.platforms !== undefined ? Boolean(legacySec.platforms) : true,
        },
      },
    };

    if (!dryRun) {
      await profileModel.collection.updateOne(
        { _id: doc._id },
        {
          $set: nextDoc,
          $unset: {
            edu: "",
            certs: "",
            train: "",
            proj: "",
            ach: "",
            res: "",
            plat: "",
            acct: "",
            privacy_settings: "",
            isPublic: "",
          },
        }
      );
    }

    migratedCount += 1;
  }

  return {
    dryRun,
    totalProfiles: docs.length,
    migratedCount,
    skippedCount,
  };
}

const isDirectRun =
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const dryRun = process.argv.includes("--dry-run");
  try {
    await mongoose.connect(config.MONGODB_URI);
    const result = await migrateProfilesToV2({ dryRun });
    logger.info(result, "Profile v2 migration finished");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Profile v2 migration failed");
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  }
}
