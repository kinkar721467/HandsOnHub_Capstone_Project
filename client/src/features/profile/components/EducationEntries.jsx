import {
  AddMoreButton,
  Input,
  Label,
  PROFILE_OPTIONS,
  RepeatableCard,
  SectionTitle,
  Select,
} from "./ProfileFields";

export default function EducationEntries({
  isPro,
  eduList,
  errors,
  updateListItem,
  addListItem,
  removeListItem,
}) {
  return (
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

      <AddMoreButton label="Add more education" onClick={() => addListItem("edu")} />
    </div>
  );
}
