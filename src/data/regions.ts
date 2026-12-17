// Philippine administrative regions. Delivery fees are set per region in /admin.
export const REGIONS = [
  { code: "NCR", label: "National Capital Region (NCR)" },
  { code: "CAR", label: "Cordillera Administrative Region (CAR)" },
  { code: "I", label: "Region I, Ilocos Region" },
  { code: "II", label: "Region II, Cagayan Valley" },
  { code: "III", label: "Region III, Central Luzon" },
  { code: "IV-A", label: "Region IV-A, CALABARZON" },
  { code: "IV-B", label: "Region IV-B, MIMAROPA" },
  { code: "V", label: "Region V, Bicol Region" },
  { code: "VI", label: "Region VI, Western Visayas" },
  { code: "VII", label: "Region VII, Central Visayas" },
  { code: "VIII", label: "Region VIII, Eastern Visayas" },
  { code: "IX", label: "Region IX, Zamboanga Peninsula" },
  { code: "X", label: "Region X, Northern Mindanao" },
  { code: "XI", label: "Region XI, Davao Region" },
  { code: "XII", label: "Region XII, SOCCSKSARGEN" },
  { code: "XIII", label: "Region XIII, Caraga" },
  { code: "BARMM", label: "Bangsamoro Autonomous Region (BARMM)" },
] as const;
export type RegionCode = (typeof REGIONS)[number]["code"];
export const regionLabel = (code: string) => REGIONS.find((r) => r.code === code)?.label ?? code;
export const isRegion = (code: unknown): code is RegionCode => typeof code === "string" && REGIONS.some((r) => r.code === code);
