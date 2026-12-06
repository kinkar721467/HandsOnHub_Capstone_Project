import {
  AddMoreButton,
  Checkbox,
  Input,
  Label,
  MonthPicker,
  PROFILE_OPTIONS,
  RepeatableCard,
  SectionTitle,
  Select,
  Textarea,
} from "./ProfileFields";

export default function ResumeWorkSection({
  isPro,
  workList,
  trainList,
  errors,
  updateListItem,
  addListItem,
  removeListItem,
}) {
  if (isPro) {
    return (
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
                <Input value={w.loc} onChange={updateListItem("work", i, "loc")} />
              </div>
              <div>
                <Label>Start month</Label>
                <MonthPicker value={w.start} onChange={updateListItem("work", i, "start")} />
              </div>
              <div>
                <Label>End month</Label>
                <MonthPicker value={w.end} onChange={updateListItem("work", i, "end")} />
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
        <AddMoreButton label="Add another role" onClick={() => addListItem("work")} />
      </div>
    );
  }

  return (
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
              <Input value={tr.role} onChange={updateListItem("train", i, "role")} />
            </div>
            <div>
              <Label>Start month</Label>
              <MonthPicker value={tr.start} onChange={updateListItem("train", i, "start")} />
            </div>
            <div>
              <Label>End month</Label>
              <MonthPicker value={tr.end} onChange={updateListItem("train", i, "end")} />
            </div>
            <div className="sm:col-span-2">
              <Label>Description</Label>
              <Textarea rows={4} value={tr.desc} onChange={updateListItem("train", i, "desc")} />
            </div>
          </div>
        </RepeatableCard>
      ))}
      <AddMoreButton label="Add more" onClick={() => addListItem("train")} />
    </div>
  );
}
