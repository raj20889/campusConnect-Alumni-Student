export const PUBLIC_COLLEGE_DATA_URL =
  "https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json";

export const COLLEGE_ALIASES = {
  cusat: {
    name: "Cochin University of Science and Technology",
    displayName: "CUSAT",
  },
  "cusat.ac.in": {
    name: "Cochin University of Science and Technology",
    displayName: "CUSAT",
  },
  "cochin university of science and technology": {
    name: "Cochin University of Science and Technology",
    displayName: "CUSAT",
  },
};

export const canonicalizeCollegeName = (name = "") => {
  const normalized = name.trim().toLowerCase();
  return COLLEGE_ALIASES[normalized]?.name || name.trim();
};

export const getCollegeDisplayName = (name = "") => {
  const normalized = name.trim().toLowerCase();
  return COLLEGE_ALIASES[normalized]?.displayName || shortenCollegeName(name);
};

export const shortenCollegeName = (name = "") =>
  name
    .replace(/\bUniversity\b/gi, "Univ.")
    .replace(/\bInstitute\b/gi, "Inst.")
    .replace(/\bTechnology\b/gi, "Tech.")
    .replace(/\bEngineering\b/gi, "Engg.")
    .replace(/\bScience and Technology\b/gi, "Sci. & Tech.")
    .replace(/\bCollege\b/gi, "Coll.")
    .replace(/\s+/g, " ")
    .trim();

export const normalizeCollegeRecord = (college) => ({
  value: college.value || college._id || college.name,
  name: canonicalizeCollegeName(college.name),
  displayName: college.displayName || getCollegeDisplayName(college.name),
  city: college.city || "",
  state: college.state || "",
});

export const normalizePublicCollege = (college) =>
  normalizeCollegeRecord({
    value: college.name,
    name: college.name,
    city: college["state-province"] || "",
    state: college.country || "",
  });

export const sortCollegeRecords = (colleges = []) =>
  [...colleges].sort((left, right) =>
    (left.displayName || left.name || "").localeCompare(right.displayName || right.name || "", undefined, {
      sensitivity: "base",
    })
  );
