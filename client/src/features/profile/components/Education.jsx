import { useState } from "react";
import {
  AddMoreButton,
  Divider,
  Input,
  Label,
  MonthPicker,
  PROFILE_OPTIONS,
  RepeatableCard,
  SaveButton,
  SectionTitle,
  Select,
  Textarea,
} from "./ProfileFields";

export default function Education({
  profile,
  setProfile,
  persistProfile,
  toast,
}) {
  const [errors, setErrors] = useState({});
  const isPro = profile.type !== "Student";
  const eduList = profile.edu?.length ? profile.edu : [{}];
  const certList = profile.certs?.length ? profile.certs : [{}];
  const skills = profile.skills ?? {};

  const updateListItem = (listKey, index, field) => (e) => {
    const val = e.target.value;
    setProfile((prev) => {
      const next = [...(prev[listKey] ?? [{}])];
      next[index] = { ...next[index], [field]: val };
      return { ...prev, [listKey]: next };
    });
    const errKey = `${listKey}.${index}.${field}`;
    if (errors[errKey]) {
      setErrors((prev) => ({ ...prev, [errKey]: false }));
    }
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
  };

  const setSkill = (field) => (e) => {
    const val = e.target.value;
    setProfile((prev) => ({
      ...prev,
      skills: { ...prev.skills, [field]: val },
    }));
  };

  const handleSave = () => {
    const nextErrors = {};
    eduList.forEach((item, i) => {
      if (!String(item.level ?? "").trim()) nextErrors[`edu.${i}.level`] = true;
      if (!String(item.inst ?? "").trim()) nextErrors[`edu.${i}.inst`] = true;
    });
    certList.forEach((item, i) => {
      if (!String(item.name ?? "").trim()) nextErrors[`certs.${i}.name`] = true;
    });

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Fill the highlighted required fields");
      return;
    }

    persistProfile(profile);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ── Academic Info ─────────────────────────────────── */}
      <div>
        <SectionTitle sub="Add every school or college you have attended.">
          {isPro ? "Highest education" : "Academic Information"}
        </SectionTitle>

        {eduList.map((edu, i) => (
          <RepeatableCard
            key={i}
            title={`Education ${i + 1}`}
            canRemove={eduList.length > 1}
            onRemove={() => removeListItem("edu", i)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label required>Level</Label>
                <Select
                  options={PROFILE_OPTIONS.level}
                  value={edu.level}
                  onChange={updateListItem("edu", i, "level")}
                  error={errors[`edu.${i}.level`]}
                />
              </div>
              <div>
                <Label required>School / College / University</Label>
                <Input
                  placeholder="Institution name"
                  value={edu.inst}
                  onChange={updateListItem("edu", i, "inst")}
                  error={errors[`edu.${i}.inst`]}
                />
              </div>
              <div>
                <Label>Degree</Label>
                <Select
                  placeholder="Select Degree"
                  options={PROFILE_OPTIONS.degree}
                  value={edu.degree}
                  onChange={updateListItem("edu", i, "degree")}
                />
              </div>
              <div>
                <Label>Branch / Specialization</Label>
                <Select
                  placeholder="Select Branch"
                  options={PROFILE_OPTIONS.branch}
                  value={edu.branch}
                  onChange={updateListItem("edu", i, "branch")}
                />
              </div>
              <div>
                <Label>Score type</Label>
                <Select
                  options={PROFILE_OPTIONS.scoreType}
                  value={edu.scType}
                  onChange={updateListItem("edu", i, "scType")}
                />
              </div>
              <div>
                <Label>Score</Label>
                <Input
                  type="number"
                  placeholder="8.5"
                  value={edu.score}
                  onChange={updateListItem("edu", i, "score")}
                />
              </div>
              <div>
                <Label>Start year</Label>
                <Select
                  placeholder="Select Year"
                  options={PROFILE_OPTIONS.yr}
                  value={edu.start}
                  onChange={updateListItem("edu", i, "start")}
                />
              </div>
              <div>
                <Label>End / graduation year</Label>
                <Select
                  placeholder="Select Year"
                  options={PROFILE_OPTIONS.yr}
                  value={edu.end}
                  onChange={updateListItem("edu", i, "end")}
                />
              </div>
              <div>
                <Label>Current status</Label>
                <Select
                  placeholder="Select Status"
                  options={PROFILE_OPTIONS.status}
                  value={edu.status}
                  onChange={updateListItem("edu", i, "status")}
                />
              </div>
            </div>
          </RepeatableCard>
        ))}

        <AddMoreButton
          label="Add more education"
          onClick={() => addListItem("edu")}
        />
      </div>

      <Divider />

      {/* ── Skills & Bio ──────────────────────────────────── */}
      <div>
        <SectionTitle>Skills & about</SectionTitle>
        <div className="flex flex-col gap-4">
          <div>
            <Label>Languages</Label>
            <Input
              placeholder="Python, JavaScript, TypeScript"
              value={skills.langs}
              onChange={setSkill("langs")}
            />
          </div>
          <div>
            <Label>Frameworks & libraries</Label>
            <Input
              placeholder="React, Next.js, Node.js"
              value={skills.fw}
              onChange={setSkill("fw")}
            />
          </div>
          <div>
            <Label>Tools & platforms</Label>
            <Input
              placeholder="PostgreSQL, Docker, Git"
              value={skills.tools}
              onChange={setSkill("tools")}
            />
          </div>
          <div>
            <Label>Soft skills</Label>
            <Input
              placeholder="Communication, Problem-solving"
              value={skills.soft}
              onChange={setSkill("soft")}
            />
          </div>
          <div>
            <Label hint="(max 500 characters)">Bio / about me</Label>
            <Textarea
              rows={5}
              maxLength={500}
              placeholder="Write a short bio about yourself…"
              value={profile.bio}
              onChange={(e) =>
                setProfile((prev) => ({ ...prev, bio: e.target.value }))
              }
            />
          </div>
        </div>
      </div>

      <Divider />

      {/* ── Certifications ────────────────────────────────── */}
      <div>
        <SectionTitle>Certifications</SectionTitle>
        {certList.map((cert, i) => (
          <RepeatableCard
            key={i}
            title={`Certification ${i + 1}`}
            canRemove={certList.length > 1}
            onRemove={() => removeListItem("certs", i)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label required>Certificate name</Label>
                <Input
                  value={cert.name}
                  onChange={updateListItem("certs", i, "name")}
                  error={errors[`certs.${i}.name`]}
                />
              </div>
              <div>
                <Label>Issuer</Label>
                <Input
                  placeholder="NPTEL, Coursera, Infosys Springboard"
                  value={cert.issuer}
                  onChange={updateListItem("certs", i, "issuer")}
                />
              </div>
              <div>
                <Label>Start month</Label>
                <MonthPicker
                  value={cert.start}
                  onChange={updateListItem("certs", i, "start")}
                />
              </div>
              <div>
                <Label>End month</Label>
                <MonthPicker
                  value={cert.end}
                  onChange={updateListItem("certs", i, "end")}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Certificate link</Label>
                <Input
                  type="url"
                  placeholder="https://"
                  value={cert.link}
                  onChange={updateListItem("certs", i, "link")}
                />
              </div>
            </div>
          </RepeatableCard>
        ))}

        <AddMoreButton
          label="Add more"
          onClick={() => addListItem("certs")}
        />
      </div>

      <SaveButton onClick={handleSave} />
    </div>
  );
}
