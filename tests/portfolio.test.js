import test from 'node:test';
import assert from 'node:assert/strict';
import { getProfileView, resumeData } from '../src/data/resume/index.js';
import { buildProfileView } from '../src/data/resume/viewBuilder.js';
import { contact } from '../src/data/resume/contact.js';
import { renderTextResume, renderHtmlResume } from '../scripts/resumeTemplates.js';

test('Code Monkey remains the default and all seven profiles share the career record', () => {
  assert.equal(getProfileView().profileSlug, 'code-monkey');
  assert.match(getProfileView().headline, /Code Monkey/);
  assert.equal(resumeData.profiles.visible.length, 7);
  const roles = resumeData.experience;
  assert.equal(roles.length, 14);
  assert.deepEqual(roles.map(job => job.dates.start), roles.map(job => job.dates.start).sort().reverse());
  for (const { id } of resumeData.profiles.visible) {
    const view = getProfileView(id);
    assert.deepEqual(view.experience.map(job => job.id), roles.map(job => job.id));
    assert.equal(view.experience[0].dateRangeText, '2024 - Present');
    assert.equal(view.experience[1].dateRangeText, 'Feb 2021 - Dec 2022');
    assert.equal(view.experience[2].title, 'Lead Developer');
    assert.equal(view.experience[7].dateRangeText, 'Jan 2007 - Jan 2011');
    const html = renderHtmlResume(view);
    const txt = renderTextResume(view);
    for (const url of [contact.portfolio, contact.linkedin, contact.github]) {
      assert.ok(html.includes('href="' + url + '"') && txt.includes(url));
    }
    assert.ok(html.includes('id="experience"'));
    assert.equal((html.match(/<article>/g) ?? []).length, roles.length);
    for (const [index, job] of view.experience.entries()) {
      const source = roles[index];
      assert.equal(job.title, source.title);
      assert.equal(job.company, source.company);
      assert.ok(job.bullets.length && job.bullets.every(text => source.description.includes(text)));
      assert.ok(txt.includes(job.dateRangeText) && html.includes(job.dateRangeText));
    }
  }
});

test('a bad profile, reference or date stops the build', () => {
  assert.throws(() => getProfileView('missing'), /Unknown resume profile/);
  for (const change of [
    { bulletSelection: { storable: [999] } },
    { bulletSelection: { unknown: [0] } },
    { experienceOverrides: { storable: { title: 'Invented' } } },
    { experienceOrder: ['storable'] },
  ]) {
    const copy = structuredClone(resumeData);
    Object.assign(copy.profiles.byId['code-monkey'], change);
    assert.throws(() => buildProfileView(copy), /Invalid profile/);
  }
  for (const dates of [
    { start: '2021-02-29', current: true }, { start: '2024' },
    { start: '2024', end: '2023' }, { start: '2024', end: '2025', current: true },
    { start: '2024', end: '2025', current: 'false' },
  ]) {
    const copy = structuredClone(resumeData);
    copy.experience[0].dates = dates;
    assert.throws(() => buildProfileView(copy), /calendar|date range/);
  }
});

test('commercial and AI profiles lead with different evidence and link both work samples', () => {
  const commercial = getProfileView('senior-dotnet');
  const systems = getProfileView('ai-systems');
  assert.match(commercial.summary[0], /Storable.*iAdvantage/);
  assert.match(systems.summary[0], /Agentica/);
  assert.match(systems.experience[0].bullets.join(' '), /authorization.*memory.*distributed QA.*AI agents/);
  for (const view of [commercial, systems]) {
    for (const url of [contact.github + '/Agentica', contact.portfolio + 'coppermine/']) {
      assert.ok(renderHtmlResume(view).includes('href="' + url + '"'));
      assert.ok(renderTextResume(view).includes(url));
    }
  }
});
