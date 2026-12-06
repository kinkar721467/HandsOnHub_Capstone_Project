function nonEmptyItems(list, mapItem) {
  if (!Array.isArray(list)) return [];
  return list
    .map(mapItem)
    .filter((item) =>
      Object.values(item).some((v) => v !== "" && v !== false && v != null)
    );
}

/**
 * Strict allowlist serializer for public profiles.
 * Never exposes email, phone, or DOB unless explicitly enabled in privacy_settings.
 */
export function serializePublicProfile({
  user,
  profile,
  perPlatform = [],
  topTopics = [],
  totalSolved = 0,
  activity = null,
  viewCount = 0,
}) {
  const privacy = profile?.privacy || profile?.privacy_settings || {};
  const sections = privacy.sections || {};
  const b = profile?.basic || {};

  const showEmail = Boolean(privacy.showEmail);
  const showPhone = Boolean(privacy.showPhone);
  const showDob = Boolean(privacy.showDob);
  const showLocation = privacy.showLocation !== false;

  const isEnabled = (key) => sections[key] !== false;

  const basic = {
    fullName: b.fullName || user.username,
    nick: b.nick || "",
    gender: b.gender || "",
    title: b.title || "",
    company: b.company || "",
    exp: b.exp || "",
    mode: b.mode || "",
    looking: b.looking || "",
    roles: b.roles || "",
    ...(showPhone ? { phone: b.phone || "" } : {}),
    ...(showDob ? { dob: b.dob || "" } : {}),
    ...(showLocation
      ? {
          country: b.country || "",
          state: b.state || "",
          city: b.city || "",
          locs: b.locs || "",
        }
      : {}),
  };

  const result = {
    username: user.username,
    avatar: user.avatar || null,
    college: user.college || "—",
    type: profile?.type || "Student",
    ...(showEmail ? { email: user.email || "" } : {}),
    basic,
    viewCount,
    updatedAt: profile?.updatedAt || null,
  };

  if (isEnabled("bio")) {
    result.bio = profile?.bio || "";
  }

  if (isEnabled("skills")) {
    const sk = profile?.skills || {};
    result.skills = {
      langs: sk.langs || "",
      fw: sk.fw || "",
      tools: sk.tools || "",
      soft: sk.soft || "",
    };
  }

  if (isEnabled("education")) {
    result.education = nonEmptyItems(profile?.education ?? profile?.edu, (e = {}) => ({
      level: e.level || "",
      inst: e.inst || "",
      degree: e.degree || "",
      branch: e.branch || "",
      scType: e.scType || "",
      score: e.score || "",
      start: e.start || "",
      end: e.end || "",
      status: e.status || "",
    }));
  }

  if (isEnabled("certifications")) {
    result.certifications = nonEmptyItems(
      profile?.certifications ?? profile?.certs,
      (c = {}) => ({
        name: c.name || "",
        issuer: c.issuer || "",
        start: c.start || "",
        end: c.end || "",
        link: c.link || "",
      })
    );
  }

  if (isEnabled("trainings")) {
    result.trainings = nonEmptyItems(
      profile?.trainings ?? profile?.train,
      (t = {}) => ({
        org: t.org || "",
        role: t.role || "",
        start: t.start || "",
        end: t.end || "",
        desc: t.desc || "",
      })
    );
  }

  if (isEnabled("projects")) {
    result.projects = nonEmptyItems(
      profile?.projects ?? profile?.proj,
      (p = {}) => ({
        title: p.title || "",
        start: p.start || "",
        end: p.end || "",
        desc: p.desc || "",
        tech: p.tech || "",
        link: p.link || "",
      })
    );
  }

  if (isEnabled("achievements")) {
    result.achievements = nonEmptyItems(
      profile?.achievements ?? profile?.ach,
      (a = {}) => ({
        title: a.title || "",
        date: a.date || "",
        link: a.link || "",
      })
    );
  }

  if (isEnabled("links")) {
    result.links = {
      linkedin: profile?.links?.linkedin ?? profile?.res?.linkedin ?? "",
      portfolio: profile?.links?.portfolio ?? profile?.res?.portfolio ?? "",
      plat: profile?.platforms ?? profile?.plat ?? {},
    };
  }

  if (isEnabled("platforms")) {
    result.platforms = {
      totalSolved,
      perPlatform,
      topTopics,
      ...(activity
        ? {
            streak: activity.streak,
            bestStreak: activity.bestStreak,
            submissionsThisYear: activity.submissionsThisYear,
            activeDays: activity.activeDays,
            heatmap: activity.heatmap,
          }
        : {}),
    };
  }

  return result;
}
