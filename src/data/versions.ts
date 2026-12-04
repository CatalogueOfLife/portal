// The set of COL versions a user can browse, derived entirely from the
// already-baked build data (no extra fetch):
//   - Extended release  -> the default; the canonical /, /data/* URLs
//   - Base release      -> the same URLs + ?v=br
//   - Annual releases    -> /annual-checklist/{year}/ (ChecklistBank-hosted, 2021+)
//
// Used by the homepage version selector, the header indicator, and the
// per-version routing/SSR (see src/lib/version.ts).
import { metadata } from './releaseMetadata';
import { changelogEntries } from './changelog';
import { isAnnualEdition } from '../lib/releaseKind.mjs';

export type VersionKind = 'extended' | 'base' | 'annual';

export interface Version {
  kind: VersionKind;
  key: number;
  /** Calendar year, for annual releases. */
  year?: number;
  /** Short label for the header indicator + selector (e.g. "Extended", "Annual 2023"). */
  label: string;
  /** The underlying release version string (e.g. "2027-01-23", "2026", "Annual Checklist 2025"). */
  version: string;
  /** True for an Extended release (dataset origin xrelease); annual editions are XRs from 2026. */
  extended: boolean;
  /** Where selecting this version navigates. */
  href: string;
  isDefault?: boolean;
}

// First annual release hosted in ChecklistBank (earlier years stay on the
// legacy archives site under the same /annual-checklist/{year}/ path).
const FIRST_CLB_ANNUAL = 2021;

const extended: Version = {
  kind: 'extended',
  key: metadata.releaseKey,
  label: 'Extended',
  version: metadata.current.version,
  extended: true,
  href: '/',
  isDefault: true,
};

const base: Version | null = metadata.base
  ? {
      kind: 'base',
      key: metadata.base.current.key,
      label: 'Base',
      version: metadata.base.current.version,
      extended: false,
      href: '/data/browse?v=br',
    }
  : null;

// The annual edition of each year: the Base release up to 2025 ("Annual
// Checklist 2025"), the Extended release from 2026 ("2026"). See releaseKind.mjs.
const annual: Version[] = changelogEntries
  .filter((e) => isAnnualEdition(e.rel.dataset.version, e.rel.extended))
  .map((e) => {
    const year = Number((e.rel.dataset.version || '').match(/(\d{4})/)?.[1]);
    return { entry: e, year };
  })
  .filter(({ year }) => Number.isFinite(year) && year >= FIRST_CLB_ANNUAL)
  // de-dupe by year (keep the first / newest, since changelog is newest-first)
  .filter(({ year }, i, arr) => arr.findIndex((x) => x.year === year) === i)
  .map(({ entry, year }) => ({
    kind: 'annual' as const,
    key: entry.rel.key,
    year,
    label: `Annual ${year}`,
    version: entry.rel.dataset.version || String(year),
    extended: entry.rel.extended,
    href: `/annual-checklist/${year}/`,
  }))
  .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));

/** All selectable versions: Extended (default), Base, then annual newest-first. */
export const versions: Version[] = [extended, ...(base ? [base] : []), ...annual];

export const extendedKey = extended.key;
export const baseKey = base?.key ?? extended.key;
export const defaultVersionKey = extended.key;
/** year -> annual release dataset key (CLB-hosted years only). */
export const annualKeyByYear: Record<number, number> = Object.fromEntries(
  annual.map((v) => [v.year as number, v.key]),
);
/** year -> whether that annual edition is an Extended release (2026+). */
export const annualExtendedByYear: Record<number, boolean> = Object.fromEntries(
  annual.map((v) => [v.year as number, v.extended]),
);
/** Annual years served by the portal (vs. the legacy archives backend). */
export const clbAnnualYears: number[] = annual.map((v) => v.year as number);
