/** School-specific constants for the API. Keep in sync with apps/web/src/lib/site.ts. */
export const BRAND = {
  name: "First Class Academy",
  admissionPrefix: "FCA",
  sampleAdmissionNo: "FCA/2024/0147",
  headName: process.env.ROOT_NAME ?? "Mr. Stephen Mutsongodza",
};

export const ADMISSION_RE = new RegExp(`^${BRAND.admissionPrefix}\\/\\d{4}\\/\\d{4}$`);
