import { Divider, SaveButton } from "./ProfileFields";
import { useProfileSection } from "../hooks/useProfileSection";
import EducationEntries from "./EducationEntries";
import SkillsAndCertsSection from "./SkillsAndCertsSection";

export default function Education({
  profile,
  setProfile,
  saveSections,
  toast,
}) {
  const {
    errors,
    saving,
    updateListItem,
    addListItem,
    removeListItem,
    validateAndSave,
  } = useProfileSection({ setProfile, saveSections, toast });

  const isPro = profile.type !== "Student";
  const eduList = profile.edu?.length ? profile.edu : [{}];
  const certList = profile.certs?.length ? profile.certs : [{}];
  const skills = profile.skills ?? {};

  const setSkill = (field) => (e) => {
    const val = e.target.value;
    setProfile((prev) => ({
      ...prev,
      skills: { ...prev.skills, [field]: val },
    }));
  };

  const pickFields = (obj = {}, keys = []) => {
    const out = {};
    for (const k of keys) {
      if (obj[k] !== undefined) out[k] = obj[k];
    }
    return out;
  };

  const hasAnyValue = (obj = {}) =>
    Object.values(obj).some((v) => v !== "" && v !== false && v != null);

  const handleSave = () => {
    const cleanEdu = eduList
      .map((item) =>
        pickFields(item, ["level", "inst", "degree", "branch", "scType", "score", "start", "end", "status"])
      )
      .filter(hasAnyValue);
    const cleanSkills = pickFields(skills, ["langs", "fw", "tools", "soft"]);
    const cleanCerts = certList
      .map((item) =>
        pickFields(item, ["name", "issuer", "start", "end", "link"])
      )
      .filter(hasAnyValue);

    return validateAndSave(
      profile,
      () => {
        const nextErrors = {};
        eduList.forEach((item, i) => {
          if (!hasAnyValue(item)) return;
          if (!String(item.level ?? "").trim()) nextErrors[`edu.${i}.level`] = true;
          if (!String(item.inst ?? "").trim()) nextErrors[`edu.${i}.inst`] = true;
        });
        certList.forEach((item, i) => {
          if (!hasAnyValue(item)) return;
          if (!String(item.name ?? "").trim()) nextErrors[`certs.${i}.name`] = true;
        });
        return nextErrors;
      },
      [
        ["education", { edu: cleanEdu }],
        ["skills", { skills: cleanSkills }],
        ["bio", { bio: profile.bio ?? "" }],
        ["certifications", { certs: cleanCerts }],
      ]
    );
  };

  return (
    <div className="flex flex-col gap-6">
      <EducationEntries
        isPro={isPro}
        eduList={eduList}
        errors={errors}
        updateListItem={updateListItem}
        addListItem={addListItem}
        removeListItem={removeListItem}
      />

      <Divider />

      <SkillsAndCertsSection
        skills={skills}
        bio={profile.bio}
        certList={certList}
        errors={errors}
        setSkill={setSkill}
        setBio={(e) => setProfile((prev) => ({ ...prev, bio: e.target.value }))}
        updateListItem={updateListItem}
        addListItem={addListItem}
        removeListItem={removeListItem}
      />

      <SaveButton onClick={handleSave} loading={saving} />
    </div>
  );
}
