// Which COL releases are annual editions, judged from the release's version
// string plus whether it is an Extended release (dataset origin `xrelease`).
// Shared by scripts/fetch-data.mjs (changelog lineages) and src/data/versions.ts
// (the annual editions the portal serves), so plain JS with no imports.
//
// From the annual release 2026 COL swapped its release naming: the Extended
// release (XR) carries the plain name and the Base release gets a suffix.
//
//                      until 2025                     from 2026
//   annual XR          (none)                         "2026"
//   annual Base        "Annual Checklist 2025"        "2026 Base"
//   monthly XR         "2026-11-20 XR"                "2027-01-23"
//   monthly Base       "2026-11-11"                   "2027-01-16 Base"
//
// Old releases are not renamed, so never tell base from XR by the version
// string: pass the `extended` flag from the dataset origin.

const LEGACY_ANNUAL = /^Annual/i;
const ANNUAL_XR = /^\d{4}$/;
const ANNUAL_BASE = /^\d{4} Base$/;

/**
 * True for any annual release, base or XR, old or new naming.
 * @param {string | null | undefined} version
 * @returns {boolean}
 */
export function isAnnualVersion(version) {
  const v = version || '';
  return LEGACY_ANNUAL.test(v) || ANNUAL_XR.test(v) || ANNUAL_BASE.test(v);
}

/**
 * True for the release that is *the* annual edition of its year: the Base
 * release up to 2025 ("Annual Checklist 2025"), the Extended release from 2026
 * ("2026"). The 2026+ annual base release ("2026 Base") is not advertised, so it
 * is not an edition.
 * @param {string | null | undefined} version
 * @param {boolean} extended
 * @returns {boolean}
 */
export function isAnnualEdition(version, extended) {
  const v = version || '';
  return extended ? ANNUAL_XR.test(v) : LEGACY_ANNUAL.test(v);
}
