import { useRef, useState } from "react";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  Checkbox,
  DatePicker,
  Divider,
  Input,
  Label,
  PROFILE_OPTIONS,
  SaveButton,
  SectionTitle,
  Select,
} from "./ProfileFields";

const PROFILE_TYPES = ["Student", "Working professional"];

export default function BasicInformation({
  profile,
  setProfile,
  photo,
  setPhoto,
  persistProfile,
  toast,
}) {
  const { user } = useAuth();
  const fileRef = useRef(null);
  const [errors, setErrors] = useState({});

  const isPro = profile.type !== "Student";
  const basic = profile.basic ?? {};

  const setBasic = (key) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setProfile((prev) => ({
      ...prev,
      basic: { ...prev.basic, [key]: val },
    }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: false }));
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Photo must be under 2 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    const requiredKeys = isPro
      ? ["fullName", "phone", "country", "state", "city", "title", "company", "exp"]
      : ["fullName", "phone", "country", "state", "city", "looking"];

    const nextErrors = {};
    for (const k of requiredKeys) {
      if (!String(basic[k] ?? "").trim()) {
        nextErrors[k] = true;
      }
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fill the highlighted required fields");
      return;
    }

    persistProfile(profile);
  };

  const displayName = basic.fullName || user?.username || "Your name";
  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase() || "??";
  const avatarSrc = photo || user?.avatar;

  return (
    <div className="flex flex-col gap-6">
      <input
        ref={fileRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handlePhotoChange}
      />

      {/* ── Profile photo + name ─────────────────────────────── */}
      <div
        className="flex items-center gap-4 pb-6"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        {avatarSrc ? (
          <img
            src={avatarSrc}
            alt={displayName}
            className="w-16 h-16 rounded-full object-cover flex-shrink-0"
            style={{ border: "2px solid rgba(255,255,255,0.14)" }}
          />
        ) : (
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center text-white font-bold text-lg flex-shrink-0"
            style={{
              background: "linear-gradient(135deg,#2d2d2d,#1a1a1a)",
              border: "2px solid rgba(255,255,255,0.14)",
            }}
          >
            {initials}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <p className="text-white font-bold text-[16px] truncate">{displayName}</p>
          <p className="text-[12px] mt-0.5 truncate" style={{ color: "rgba(255,255,255,0.45)" }}>
            {profile.acct?.email || user?.email || "—"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium flex-shrink-0
                     transition-all duration-200 hover:bg-white/15"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
            color: "#fff",
          }}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
          </svg>
          Edit photo
        </button>
      </div>

      {/* ── I am a toggle ──────────────────────────────────── */}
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
                onClick={() => setProfile((prev) => ({ ...prev, type: t }))}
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

      {/* ── Basic Details ──────────────────────────────────── */}
      <div>
        <SectionTitle>Basic Details</SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label required>Full Name</Label>
            <Input
              placeholder="Your full name"
              value={basic.fullName}
              onChange={setBasic("fullName")}
              error={errors.fullName}
            />
          </div>
          <div>
            <Label>Nick Name</Label>
            <Input
              placeholder="Your nick name"
              value={basic.nick}
              onChange={setBasic("nick")}
            />
          </div>
          <div>
            <Label required>Phone</Label>
            <Input
              type="tel"
              placeholder="+91 98111 22334"
              value={basic.phone}
              onChange={setBasic("phone")}
              error={errors.phone}
            />
          </div>
          <div>
            <Label>Gender</Label>
            <Select
              placeholder="Select Gender"
              options={PROFILE_OPTIONS.gender}
              value={basic.gender}
              onChange={setBasic("gender")}
            />
          </div>
          <div>
            <Label>Date of birth</Label>
            <DatePicker
              value={basic.dob}
              onChange={setBasic("dob")}
              placeholder="Select date of birth"
            />
          </div>
          <div>
            <Label required>Country</Label>
            <Select
              placeholder="Select Country"
              options={PROFILE_OPTIONS.country}
              value={basic.country}
              onChange={setBasic("country")}
              error={errors.country}
            />
          </div>
          <div>
            <Label required>State</Label>
            <Input
              placeholder="Karnataka"
              value={basic.state}
              onChange={setBasic("state")}
              error={errors.state}
            />
          </div>
          <div>
            <Label required>City</Label>
            <Input
              placeholder="Bengaluru"
              value={basic.city}
              onChange={setBasic("city")}
              error={errors.city}
            />
          </div>
        </div>
      </div>

      <Divider />

      {/* ── Career Preferences / Current Job ───────────────── */}
      <div>
        <SectionTitle>{isPro ? "Current job" : "Career preferences"}</SectionTitle>
        {isPro ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label required>Current job title</Label>
              <Input
                placeholder="Software Engineer"
                value={basic.title}
                onChange={setBasic("title")}
                error={errors.title}
              />
            </div>
            <div>
              <Label required>Current company</Label>
              <Input
                placeholder="TechSolutions India"
                value={basic.company}
                onChange={setBasic("company")}
                error={errors.company}
              />
            </div>
            <div>
              <Label required>Total experience (years)</Label>
              <Input
                type="number"
                placeholder="3.0"
                value={basic.exp}
                onChange={setBasic("exp")}
                error={errors.exp}
              />
            </div>
            <div>
              <Label>Notice period</Label>
              <Select
                options={PROFILE_OPTIONS.notice}
                value={basic.notice}
                onChange={setBasic("notice")}
              />
            </div>
            <div>
              <Label>Current CTC (LPA)</Label>
              <Input
                type="number"
                placeholder="12"
                value={basic.ctc}
                onChange={setBasic("ctc")}
              />
            </div>
            <div>
              <Label>Expected CTC (LPA)</Label>
              <Input
                type="number"
                placeholder="16"
                value={basic.ectc}
                onChange={setBasic("ectc")}
              />
            </div>
            <div>
              <Label>Preferred work mode</Label>
              <Select
                options={PROFILE_OPTIONS.mode}
                value={basic.mode}
                onChange={setBasic("mode")}
              />
            </div>
            <div>
              <Label>Preferred locations</Label>
              <Input
                placeholder="Pune, Remote"
                value={basic.locs}
                onChange={setBasic("locs")}
              />
            </div>
            <div className="sm:col-span-2 pt-1">
              <Checkbox
                label="Open to relocate"
                checked={basic.reloc}
                onChange={setBasic("reloc")}
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label required>Looking for</Label>
              <Select
                options={PROFILE_OPTIONS.looking}
                value={basic.looking}
                onChange={setBasic("looking")}
                error={errors.looking}
              />
            </div>
            <div>
              <Label>Preferred roles</Label>
              <Input
                placeholder="Frontend, Backend"
                value={basic.roles}
                onChange={setBasic("roles")}
              />
            </div>
            <div className="sm:col-span-2">
              <Label>Preferred locations</Label>
              <Input
                placeholder="Hyderabad, Remote"
                value={basic.locs}
                onChange={setBasic("locs")}
              />
            </div>
          </div>
        )}
      </div>

      <SaveButton onClick={handleSave} />
    </div>
  );
}
