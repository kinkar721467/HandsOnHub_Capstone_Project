import {
  Checkbox,
  Input,
  Label,
  PROFILE_OPTIONS,
  SectionTitle,
  Select,
} from "./ProfileFields";

export default function BasicPreferenceFields({ isPro, basic, errors, setBasic }) {
  return (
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
  );
}
