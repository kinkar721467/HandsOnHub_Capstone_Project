import { useAuth } from "../../auth/hooks/useAuth";
import { useProfileSection } from "../hooks/useProfileSection";
import { Divider, SaveButton, SectionTitle } from "./ProfileFields";
import ProfilePhotoUpload from "./ProfilePhotoUpload";
import BasicPersonalFields from "./BasicPersonalFields";
import BasicPreferenceFields from "./BasicPreferenceFields";

const PROFILE_TYPES = ["Student", "Working Professional"];

export default function BasicInformation({
  profile,
  setProfile,
  photo,
  setPhoto,
  saveSections,
  toast,
}) {
  const { user } = useAuth();
  const { errors, setErrors, clearError, validateAndSave, saving } = useProfileSection({
    setProfile,
    saveSections,
    toast,
  });

  const isPro = profile.type !== "Student";
  const basic = profile.basic ?? {};

  const setBasic = (key) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setProfile((prev) => ({
      ...prev,
      basic: { ...prev.basic, [key]: val },
    }));
    clearError(key);
  };

  const handleSave = () => {
    const requiredKeys = isPro
      ? ["fullName", "phone", "country", "state", "city", "title", "company", "exp"]
      : ["fullName", "phone", "country", "state", "city", "looking"];

    const normalizedType =
      profile.type === "Student" ? "Student" : "Working Professional";

    const allowedBasicKeys = [
      "fullName", "nick", "phone", "gender", "dob", "country", "state", "city",
      "title", "company", "exp", "notice", "ctc", "ectc", "mode", "locs",
      "reloc", "looking", "roles",
    ];
    const cleanBasic = {};
    for (const key of allowedBasicKeys) {
      if (basic[key] !== undefined) cleanBasic[key] = basic[key];
    }

    return validateAndSave(
      profile,
      () => {
        const nextErrors = {};
        for (const k of requiredKeys) {
          if (!String(basic[k] ?? "").trim()) {
            nextErrors[k] = true;
          }
        }
        return nextErrors;
      },
      [["basic", { type: normalizedType, basic: cleanBasic }]]
    );
  };

  const displayName = basic.fullName || user?.username || "Your name";
  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "??";

  return (
    <div className="flex flex-col gap-6">
      <ProfilePhotoUpload
        avatarSrc={photo || user?.avatar}
        displayName={displayName}
        initials={initials}
        email={profile.acct?.email || user?.email || "—"}
        onPhotoChange={setPhoto}
        toast={toast}
      />

      <div>
        <SectionTitle>I am a</SectionTitle>
        <div
          className="inline-flex p-1 rounded-xl gap-1"
          style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {PROFILE_TYPES.map((t) => {
            const active = profile.type === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => {
                  setErrors({});
                  setProfile((prev) => ({ ...prev, type: t }));
                }}
                className="px-4 py-2 rounded-lg text-[13px] font-medium transition-all duration-200"
                style={{
                  background: active ? "#ffffff" : "transparent",
                  color: active ? "#09090b" : "rgba(255,255,255,0.58)",
                }}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>

      <Divider />

      <BasicPersonalFields basic={basic} errors={errors} setBasic={setBasic} />

      <Divider />

      <BasicPreferenceFields isPro={isPro} basic={basic} errors={errors} setBasic={setBasic} />

      <SaveButton onClick={handleSave} loading={saving} />
    </div>
  );
}
