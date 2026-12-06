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

export default function SkillsAndCertsSection({
  skills,
  bio,
  certList,
  errors,
  setSkill,
  setBio,
  updateListItem,
  addListItem,
  removeListItem,
}) {
  return (
    <>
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
              value={bio}
              onChange={setBio}
            />
          </div>
        </div>
      </div>

      <Divider />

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
                <MonthPicker value={cert.start} onChange={updateListItem("certs", i, "start")} />
              </div>
              <div>
                <Label>End month</Label>
                <MonthPicker value={cert.end} onChange={updateListItem("certs", i, "end")} />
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

        <AddMoreButton label="Add more" onClick={() => addListItem("certs")} />
      </div>
    </>
  );
}
