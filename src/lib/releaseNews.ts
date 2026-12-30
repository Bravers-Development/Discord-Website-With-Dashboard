export const ANTINUKE_RELEASE = {
  version: 'v3.9.9',
  title: 'Limit System Mode is here',
  slug: 'antinuke-v3-9-9',
  publishedDate: 'September 12, 2026',
  publishedAt: '2026-09-12T00:00:00Z',
  expiresAt: '2026-09-19T00:00:00Z',
} as const;

export const isAntinukeReleaseActive = (now = new Date()) =>
  now >= new Date(ANTINUKE_RELEASE.publishedAt) && now < new Date(ANTINUKE_RELEASE.expiresAt);

export const DASHBOARD_RELEASE = {
  title: 'Bravers V4 is here: the web dashboard is live',
  slug: 'bravers-v4-update',
  publishedDate: 'October 9, 2026',
  publishedAt: '2026-10-09T00:00:00Z',
  expiresAt: '2026-10-16T00:00:00Z',
} as const;

export const isDashboardReleaseActive = (now = new Date()) =>
  now >= new Date(DASHBOARD_RELEASE.publishedAt) && now < new Date(DASHBOARD_RELEASE.expiresAt);