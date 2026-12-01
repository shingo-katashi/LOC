export const LANDING_ENTRY_PATHS = ["/", "/skidki", "/rasprodazha"] as const;

export type LandingEntryPath = (typeof LANDING_ENTRY_PATHS)[number];

export function isLandingEntryPath(value: string): value is LandingEntryPath {
  return (LANDING_ENTRY_PATHS as readonly string[]).includes(value);
}