import {
  AddMoreButton,
  Divider,
  Input,
  Label,
  MonthPicker,
  RepeatableCard,
  SectionTitle,
  Textarea,
} from "./ProfileFields";

const LINK_FIELDS = [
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
];

export default function ResumeProjectsSection({
  projList,
  achList,
  res,
  errors,
  updateListItem,
  addListItem,
  removeListItem,
  setRes,
}) {
  return (
    <>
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
                <MonthPicker value={p.start} onChange={updateListItem("proj", i, "start")} />
              </div>
              <div>
                <Label>End month</Label>
                <MonthPicker value={p.end} onChange={updateListItem("proj", i, "end")} />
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
        <AddMoreButton label="Add another project" onClick={() => addListItem("proj")} />
      </div>

      <Divider />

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
                <MonthPicker value={a.date} onChange={updateListItem("ach", i, "date")} />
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

      <div>
        <SectionTitle sub="Add links to your online profiles and portfolio.">
          Links & portfolio
        </SectionTitle>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {LINK_FIELDS.map(({ key, label, placeholder, color }) => (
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
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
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
    </>
  );
}
