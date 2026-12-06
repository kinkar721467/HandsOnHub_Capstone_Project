import {
  DatePicker,
  Input,
  Label,
  PROFILE_OPTIONS,
  SectionTitle,
  Select,
} from "./ProfileFields";

export default function BasicPersonalFields({ basic, errors, setBasic }) {
  return (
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
  );
}
