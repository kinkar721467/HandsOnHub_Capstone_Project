export const years = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => String(to - i));

export const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

export const DAYS_SHORT = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export const PROFILE_OPTIONS = {
  gender: ["Male", "Female", "Non-binary", "Prefer not to say"],
  country: [
    "India",
    "United States",
    "United Kingdom",
    "Canada",
    "Germany",
    "Australia",
    "Singapore",
    "Other",
  ],
  level: ["10th", "12th", "Diploma", "Bachelor’s", "Master’s", "PhD"],
  degree: [
    "B.Tech",
    "B.E.",
    "BCA",
    "B.Sc",
    "B.Com",
    "M.Tech",
    "MCA",
    "MBA",
    "M.Sc",
    "Other",
  ],
  branch: [
    "Computer Science",
    "Information Technology",
    "Electronics",
    "Electrical",
    "Mechanical",
    "Civil",
    "Data Science",
    "Other",
  ],
  status: ["Studying", "Graduated", "Dropped"],
  scoreType: ["CGPA", "Percentage"],
  yr: years(2010, 2032),
  looking: ["Internship", "Full-time job", "Internship + Full-time"],
  notice: ["Immediate", "15 days", "30 days", "60 days", "90 days"],
  mode: ["On-site", "Hybrid", "Remote", "Any"],
  empType: ["Full-time", "Part-time", "Internship", "Contract", "Freelance"],
};
