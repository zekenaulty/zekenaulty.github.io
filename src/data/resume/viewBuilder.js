import { validateProfileReferences } from './profileValidation.js';

const monthYearFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDate(value) {
  if (typeof value === 'string' && /^\d{4}$/.test(value)) return value;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}(-\d{2})?$/.test(value)) {
    throw new Error('Expected a calendar year, month or date.');
  }
  const iso = value.length === 7 ? value + '-01' : value;
  const date = new Date(iso);
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== iso) {
    throw new Error('Invalid calendar date: ' + value);
  }
  return monthYearFormatter.format(date);
}

function mergeExperience(base, override) {
  if (!override) return base;

  // Tailoring changes narrative only; employment facts always come from canonical data.
  return {
    ...base,
    description: override.description ?? base.description,
    summary: override.summary ?? base.summary,
    skillsUsed: override.skillsUsed ?? base.skillsUsed,
  };
}

function normalizeExperience(entry) {
  const dates = entry.dates;
  if (!dates?.start || (dates.current !== undefined && typeof dates.current !== 'boolean') ||
      Boolean(dates.end) === (dates.current === true) ||
      (dates.end && dates.end < dates.start)) {
    throw new Error('Expected an ordered date range or an explicitly current role: ' + entry.id);
  }
  const start = formatDate(dates.start);
  const end = dates.current ? 'Present' : formatDate(dates.end);
  const dateRangeText = [start, end].join(' - ');

  return {
    ...entry,
    dates: entry?.dates ?? {},
    start,
    end,
    dateRangeText,
    bullets: entry.description ?? [],
  };
}

function buildSkillsBuckets(skillsCatalog, profile) {
  const skillNames = skillsCatalog.map((entry) => entry?.name ?? entry).filter(Boolean);
  const skillsPrimary = profile.skillsPrimary ?? [];
  const skillsSecondary = profile.skillsSecondary ?? [];
  const focus = new Set([...skillsPrimary, ...skillsSecondary].filter(Boolean));
  const skillsOther = skillNames.filter((name) => !focus.has(name));

  return {
    buckets: {
      core: skillsPrimary,
      supporting: skillsSecondary,
      other: skillsOther,
    },
    primary: skillsPrimary,
    secondary: skillsSecondary,
  };
}

export function buildProfileView(resumeData, profileSlug) {
  const id = profileSlug ?? resumeData.profiles.defaultProfileId;
  if (!Object.hasOwn(resumeData.profiles.byId, id)) throw new Error('Unknown resume profile: ' + id);
  const profile = resumeData.profiles.byId[id];

  const errors = validateProfileReferences(profile, resumeData);
  if (errors.length) {
    throw new Error(`Invalid profile "${profile?.id ?? profileSlug}": ${errors.join(' ')}`);
  }

  // An overlay can choose roles, but cannot move an older employer ahead of a newer one.
  const include = profile.experienceOrder && new Set(profile.experienceOrder);
  const experiences = resumeData.experience
    .filter((role) => !include || include.has(role.id))
    .map((role) => {
      const selected = profile.bulletSelection?.[role.id];
      const override = selected
        ? { description: selected.map(index => role.description[index]) }
        : profile.experienceOverrides?.[role.id];
      return normalizeExperience(mergeExperience(role, override));
    });

  const about = profile.summary
    ? { id: `about-${profile.id}`, label: profile.label, paragraphs: profile.summary }
    : (profile.aboutKey && resumeData.aboutVariants[profile.aboutKey]) ||
      resumeData.aboutVariants.master;

  const skillsInfo = buildSkillsBuckets(resumeData.skills, profile);

  return {
    profileSlug: profile.id,
    profileLabel: profile.label,
    profileKind: profile.kind,
    headline: profile.headline,
    about,
    summary: about?.paragraphs ?? [],
    experience: experiences,
    experiences,
    skills: resumeData.skills,
    skillsBuckets: skillsInfo.buckets,
    skillsByCategory: skillsInfo.buckets,
    skillsPrimary: skillsInfo.primary,
    skillsSecondary: skillsInfo.secondary,
    skillsCatalog: resumeData.skills,
    profile,
  };
}
