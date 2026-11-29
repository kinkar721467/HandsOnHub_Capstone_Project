import { useRef, useState } from "react";
import {
  AddMoreButton,
  Checkbox,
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

function ResumeUploadBox({ fileName, onFileSelect, onRemove, toast }) {
  const ref = useRef(null);

  const handleFile = (f) => {
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast.error("Resume must be under 5 MB");
      return;
    }
    onFileSelect(f.name);
  };

  return (
    <div>
      <div
        onDrop={(e) => {
          e.preventDefault();
          handleFile(e.dataTransfer.files?.[0]);
        }}
        onDragOver={(e) => e.preventDefault()}
        onClick={() => ref.current?.click()}
        className="flex flex-col items-center justify-center gap-3 rounded-2xl cursor-pointer
                   transition-all duration-200 hover:border-white/30"
        style={{
          border: "2px dashed rgba(255,255,255,0.12)",
          background: "rgba(255,255,255,0.03)",
          minHeight: 140,
          padding: "24px 20px",
        }}
      >
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{
            background: "rgba(255,255,255,0.08)",
            color: "rgba(255,255,255,0.7)",
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <polyline points="10 9 9 9 8 9" />
          </svg>
        </div>
        {fileName ? (
          <p className="text-sm text-white font-medium">{fileName}</p>
        ) : (
          <>
            <p className="text-sm font-medium text-white">
              Drag & drop or{" "}
              <span style={{ color: "rgba(255,255,255,0.6)" }}>browse</span>
            </p>
            <p className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
              PDF, DOC or DOCX — max 5 MB
            </p>
          </>
        )}
        <input
          ref={ref}
          type="file"
          accept=".pdf,.doc,.docx"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
      </div>
      {fileName && (
        <button
          type="button"
          onClick={onRemove}
          className="text-[11px] mt-1.5 transition-colors"
          style={{ color: "rgba(239,68,68,0.7)" }}
        >
          Remove
        </button>
      )}
    </div>
  );
}

export default function Resume({ profile, setProfile, persistProfile, toast }) {
  const [errors, setErrors] = useState({});
  const isPro = profile.type !== "Student";

  const workList = profile.work?.length ? profile.work : [{}];
  const trainList = profile.train?.length ? profile.train : [{}];
  const projList = profile.proj?.length ? profile.proj : [{}];
  const achList = profile.ach?.length ? profile.ach : [{}];
  const res = profile.res ?? {};

  const updateListItem = (listKey, index, field) => (e) => {
    const val = e.target.type === "checkbox" ? e.target.checked : e.target.value;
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

  const setRes = (field) => (e) => {
    const val = e.target.value;
    setProfile((prev) => ({
      ...prev,
      res: { ...prev.res, [field]: val },
    }));
  };

  const handleSave = () => {
    const nextErrors = {};
    if (isPro) {
      workList.forEach((item, i) => {
        if (!String(item.company ?? "").trim()) nextErrors[`work.${i}.company`] = true;
        if (!String(item.title ?? "").trim()) nextErrors[`work.${i}.title`] = true;
      });
    } else {
      trainList.forEach((item, i) => {
        if (!String(item.org ?? "").trim()) nextErrors[`train.${i}.org`] = true;
      });
    }
    projList.forEach((item, i) => {
      if (!String(item.title ?? "").trim()) nextErrors[`proj.${i}.title`] = true;
    });
    achList.forEach((item, i) => {
      if (!String(item.title ?? "").trim()) nextErrors[`ach.${i}.title`] = true;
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
      {/* ── Resume Upload ─────────────────────────────────── */}
      <div>
        <SectionTitle sub="Upload your latest resume in PDF or Word format.">
          Resume / CV
        </SectionTitle>
        <ResumeUploadBox
          fileName={res.file}
          onFileSelect={(name) =>
            setProfile((prev) => ({ ...prev, res: { ...prev.res, file: name } }))
          }
          onRemove={() =>
            setProfile((prev) => ({ ...prev, res: { ...prev.res, file: "" } }))
          }
          toast={toast}
        />
      </div>

      <Divider />

      {/* ── Work Experience / Training & Internship ───────── */}
      {isPro ? (
        <div>
          <SectionTitle>Work experience</SectionTitle>
          {workList.map((w, i) => (
            <RepeatableCard
              key={i}
              title={`Role ${i + 1}`}
              canRemove={workList.length > 1}
              onRemove={() => removeListItem("work", i)}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label required>Company</Label>
                  <Input
                    value={w.company}
                    onChange={updateListItem("work", i, "company")}
                    error={errors[`work.${i}.company`]}
                  />
                </div>
                <div>
                  <Label required>Job title</Label>
                  <Input
                    value={w.title}
                    onChange={updateListItem("work", i, "title")}
                    error={errors[`work.${i}.title`]}
                  />
                </div>
                <div>
                  <Label>Employment type</Label>
                  <Select
                    options={PROFILE_OPTIONS.empType}
                    value={w.type}
                    onChange={updateListItem("work", i, "type")}
                  />
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    value={w.loc}
                    onChange={updateListItem("work", i, "loc")}
                  />
                </div>
                <div>
                  <Label>Start month</Label>
                  <MonthPicker
                    value={w.start}
                    onChange={updateListItem("work", i, "start")}
                  />
                </div>
                <div>
                  <Label>End month</Label>
                  <MonthPicker
                    value={w.end}
                    onChange={updateListItem("work", i, "end")}
                  />
                </div>
                <div className="sm:col-span-2 pt-1">
                  <Checkbox
                    label="I currently work here"
                    checked={w.now}
                    onChange={updateListItem("work", i, "now")}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Responsibilities & impact</Label>
                  <Textarea
                    rows={4}
                    placeholder="• What you built or improved, with numbers where possible"
                    value={w.desc}
                    onChange={updateListItem("work", i, "desc")}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Skills used</Label>
                  <Input
                    placeholder="TypeScript, React, AWS"
                    value={w.tech}
                    onChange={updateListItem("work", i, "tech")}
                  />
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddMoreButton
            label="Add another role"
            onClick={() => addListItem("work")}
          />
        </div>
      ) : (
        <div>
          <SectionTitle>Training / internship</SectionTitle>
          {trainList.map((tr, i) => (
            <RepeatableCard
              key={i}
              title={`Training ${i + 1}`}
              canRemove={trainList.length > 1}
              onRemove={() => removeListItem("train", i)}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label required>Organization</Label>
                  <Input
                    value={tr.org}
                    onChange={updateListItem("train", i, "org")}
                    error={errors[`train.${i}.org`]}
                  />
                </div>
                <div>
                  <Label>Role / course</Label>
                  <Input
                    value={tr.role}
                    onChange={updateListItem("train", i, "role")}
                  />
                </div>
                <div>
                  <Label>Start month</Label>
                  <MonthPicker
                    value={tr.start}
                    onChange={updateListItem("train", i, "start")}
                  />
                </div>
                <div>
                  <Label>End month</Label>
                  <MonthPicker
                    value={tr.end}
                    onChange={updateListItem("train", i, "end")}
                  />
                </div>
                <div className="sm:col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    rows={4}
                    value={tr.desc}
                    onChange={updateListItem("train", i, "desc")}
                  />
                </div>
              </div>
            </RepeatableCard>
          ))}
          <AddMoreButton
            label="Add more"
            onClick={() => addListItem("train")}
          />
        </div>
      )}

      <Divider />

      {/* ── Projects ──────────────────────────────────────── */}
      <div>
        <SectionTitle>Projects</SectionTitle>
        {projList.map((p, i) => (
          <RepeatableCard
            key={i}
            title={`Project ${i + 1}`}
            canRemove={projList.length > 1}
            onRemove={() => removeListItem("proj", i)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label required>Title</Label>
                <Input
                  value={p.title}
                  onChange={updateListItem("proj", i, "title")}
                  error={errors[`proj.${i}.title`]}
                />
              </div>
              <div>
                <Label>Start month</Label>
                <MonthPicker
                  value={p.start}
                  onChange={updateListItem("proj", i, "start")}
                />
              </div>
              <div>
                <Label>End month</Label>
                <MonthPicker
                  value={p.end}
                  onChange={updateListItem("proj", i, "end")}
                />
              </div>
              <div className="sm:col-span-2">
                <Label>Description (bullet points)</Label>
                <Textarea
                  rows={4}
                  placeholder="• What you built and how"
                  value={p.desc}
                  onChange={updateListItem("proj", i, "desc")}
                />
              </div>
              <div>
                <Label>Tech stack</Label>
                <Input
                  placeholder="React, Node.js, PostgreSQL"
                  value={p.tech}
                  onChange={updateListItem("proj", i, "tech")}
                />
              </div>
              <div>
                <Label>GitHub / live link</Label>
                <Input
                  type="url"
                  placeholder="https://"
                  value={p.link}
                  onChange={updateListItem("proj", i, "link")}
                />
              </div>
            </div>
          </RepeatableCard>
        ))}
        <AddMoreButton
          label="Add another project"
          onClick={() => addListItem("proj")}
        />
      </div>

      <Divider />

      {/* ── Achievements ──────────────────────────────────── */}
      <div>
        <SectionTitle>Achievements</SectionTitle>
        {achList.map((a, i) => (
          <RepeatableCard
            key={i}
            title={`Achievement ${i + 1}`}
            canRemove={achList.length > 1}
            onRemove={() => removeListItem("ach", i)}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <Label required>Title</Label>
                <Input
                  placeholder="Finalist in Smart India Hackathon"
                  value={a.title}
                  onChange={updateListItem("ach", i, "title")}
                  error={errors[`ach.${i}.title`]}
                />
              </div>
              <div>
                <Label>Date</Label>
                <MonthPicker
                  value={a.date}
                  onChange={updateListItem("ach", i, "date")}
                />
              </div>
              <div>
                <Label>Proof link</Label>
                <Input
                  type="url"
                  placeholder="https://"
                  value={a.link}
                  onChange={updateListItem("ach", i, "link")}
                />
              </div>
            </div>
          </RepeatableCard>
        ))}
        <AddMoreButton label="Add more" onClick={() => addListItem("ach")} />
      </div>

      <Divider />

      {/* ── Links & Portfolio ─────────────────────────────── */}
      <div>
        <SectionTitle sub="Add links to your online profiles and portfolio.">
          Links & portfolio
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            {
              key: "linkedin",
              label: "LinkedIn",
              placeholder: "https://linkedin.com/in/yourprofile",
              color: "#0077b5",
            },
            {
              key: "portfolio",
              label: "Portfolio website",
              placeholder: "https://yourportfolio.com",
              color: "#34d399",
            },
          ].map(({ key, label, placeholder, color }) => (
            <div key={key}>
              <Label>{label}</Label>
              <div className="relative">
                <input
                  type="url"
                  placeholder={placeholder}
                  value={res[key] ?? ""}
                  onChange={setRes(key)}
                  className="w-full pl-4 pr-10 py-2.5 text-sm text-white placeholder-gray-600 rounded-xl outline-none
                             transition-all duration-200 focus:ring-2 focus:ring-white/20"
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                  }}
                />
                {res[key] && (
                  <a
                    href={res[key]}
                    target="_blank"
                    rel="noreferrer"
                    className="absolute right-3 top-1/2 -translate-y-1/2 transition-opacity hover:opacity-80"
                    style={{ color }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    >
                      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                      <polyline points="15 3 21 3 21 9" />
                      <line x1="10" y1="14" x2="21" y2="3" />
                    </svg>
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <SaveButton onClick={handleSave} />
    </div>
  );
}
