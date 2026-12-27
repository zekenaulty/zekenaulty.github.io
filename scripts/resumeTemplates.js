import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, Footer, HeadingLevel,
  LevelFormat, LineRuleType, Packer, PageNumber, Paragraph, TabStopType, TextRun,
} from 'docx';
import PDFDocument from 'pdfkit';
import { workSamples } from '../src/data/resume/workSamples.js';
import { contact } from '../src/data/resume/contact.js';

const ink = '172F47';
const body = '23384A';
const accent = '00695F';
const muted = '455D70';
const rule = 'A6C7C5';
const contactLinks = [contact.portfolio, contact.github, contact.linkedin].map((url) => ({
  url, label: url.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''),
}));

// All four renderers honor the selected order. Never append the unselected skills catalog,
// internal profile label, or a second summary of the same accomplishment.
function content(view) {
  const skills = view.skillsBuckets ?? view.skillsByCategory ?? {};
  const selected = [...(skills.core ?? view.skillsPrimary ?? []), ...(skills.supporting ?? view.skillsSecondary ?? [])];
  if (!selected.length) {
    for (const { id } of view.experience ?? []) {
      selected.push(...(view.profile?.experienceOverrides?.[id]?.skillsUsed ?? []));
    }
  }
  const focus = [...new Set(selected)].join(', ');
  const sections = [];
  for (const job of view.experience ?? []) {
    if (!job.dateRangeText?.trim()) throw new Error('Missing canonical date range for role ' + job.id);
    const independent = job.independent || job.id === 'ai-research';
    const section = independent ? 'Independent work' : 'Professional experience';
    if (sections.at(-1)?.title !== section) {
      sections.push({ id: independent ? 'independent' : 'experience', title: section, jobs: [] });
    }
    const bullets = job.bullets ?? job.description ?? [];
    sections.at(-1).jobs.push({
      company: job.company, title: job.title, date: job.dateRangeText,
      place: [job.location, job.remote ? 'Remote' : ''].filter(Boolean).join(' / '),
      bullets: bullets.length || !job.summary ? bullets : [job.summary],
    });
  }
  const samples = workSamples(view.profile);
  const links = samples.length ? [
    ...contactLinks.map(({ url }, i) => ({ url, label: ['Portfolio', 'GitHub', 'LinkedIn'][i] })),
    ...samples,
  ] : contactLinks;
  return { links, headline: view.headline ?? '', summary: view.summary ?? [], focus, sections };
}

function escapeHtml(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const css = `
  * { box-sizing: border-box; }
  body { margin: 0; font: 1rem/1.53 "Segoe UI", Arial, sans-serif; color: #${body}; background: #f0f4f6; }
  main { margin: 1.75rem auto; max-width: 56rem; background: white; padding: clamp(1.2rem, 6vw, 3.7rem); }
  h1, h2, h3, p, ul { margin: 0; }
  h1, h2, h3 { line-height: 1.2; }
  h1, h3 { color: #${ink}; }
  h1 { font-size: clamp(2rem, 6vw, 2.8rem); letter-spacing: -.025em; }
  h2 { margin: 1.7rem 0 .7rem; padding-bottom: .3rem; border-bottom: 1px solid #${rule};
       color: #${accent}; font-size: .95rem; text-transform: uppercase; letter-spacing: .08em; }
  h3, .headline { font-size: 1.19rem; }
  .headline { font-weight: 600; color: #${accent}; }
  address, nav, .row { display: flex; flex-wrap: wrap; gap: .15rem 1.1rem; align-items: baseline; }
  address, .date, .place { font-size: .9rem; color: #${muted}; font-style: normal; }
  address { margin: .45rem 0 1.15rem; }
  a { color: #${accent}; text-underline-offset: .17em; overflow-wrap: anywhere; }
  a:hover, a:focus-visible { color: #${ink}; }
  .row { justify-content: space-between; }
  .role { font-weight: 600; }
  .place { font-weight: 400; margin-left: .7rem; display: inline-block; }
  p + p { margin-top: .5rem; }
  article + article { margin-top: 1.28rem; }
  ul { padding-left: 1.12rem; margin-top: .32rem; }
  li::marker { color: #${accent}; }
  nav { margin-top: 2.2rem; padding-top: 1rem; border-top: 1px solid #${rule}; font-weight: 600; }
  @media (max-width: 39rem) {
    main { margin: 0; }
    .place { display: block; margin: 0; }
    .row { flex-direction: column; }
  }
  @page { size: letter; margin: .55in .62in; }
  @media print {
    body { background: white; font: 10.5pt/1.25 Arial, sans-serif; }
    main { margin: 0; padding: 0; max-width: none; }
    h1 { font-size: 26pt; }
    .headline { font-size: 14pt; }
    h2 { font-size: 10pt; margin: 11pt 0 6pt; break-after: avoid; }
    h3 { font-size: 12pt; }
    .row, .role { break-after: avoid; }
    address, .place, .date { font-size: 9.5pt; }
    address { margin: 4pt 0 8pt; gap: 9pt; }
    article, li { break-inside: avoid; }
    article + article { margin-top: 9pt; }
    ul { margin-top: 2pt; }
    nav { display: none; }
  }
`;

export function renderHtmlResume(view, { privatePreview = false } = {}) {
  const { links, headline, summary, focus, sections } = content(view);
  const h = escapeHtml;
  const renderJob = (job) => `<article>
      <div class="row"><h3>${h(job.company)}</h3><span class="date">${h(job.date)}</span></div>
      <p class="role">${h(job.title)}${job.place ? ` <span class="place">${h(job.place)}</span>` : ''}</p>
      ${job.bullets.length ? `<ul>${job.bullets.map((b) => `<li>${h(b)}</li>`).join('')}</ul>` : ''}
    </article>`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${h(contact.name)} — ${h(headline)}</title>
  <meta name="description" content="${h(summary[0] || headline)}">
  ${privatePreview ? '<meta name="robots" content="noindex, nofollow, noarchive">' :
    `<link rel="canonical" href="${h(contact.portfolio.replace(/\/$/, ''))}/resume/${encodeURIComponent(view.profileSlug)}/">`}
  <style>${css}</style>
</head>
<body>
<main>
  <header>
    <h1>${h(contact.name)}</h1>
    <p class="headline">${h(headline)}</p>
    <address>${h(contact.location)} ${links.map(({ url, label }) => `<a href="${h(url)}">${h(label)}</a>`).join(' ')}</address>
  </header>
  <div id="summary">${summary.map((p) => `<p>${h(p)}</p>`).join('\n  ')}</div>
  ${focus ? `<section id="skills"><h2>Technical skills</h2><p>${h(focus)}</p></section>` : ''}
  ${sections.map(({ id, title, jobs }) => `<section id="${id}"><h2>${h(title)}</h2>
    ${jobs.map(renderJob).join('\n    ')}
  </section>`).join('\n  ')}
  <nav id="downloads" aria-label="Download résumé">
    <a href="./resume.pdf">Download PDF</a>
    <a href="./resume.docx">Word document</a>
    <a href="./resume.txt">Plain text</a>
  </nav>
</main>
</body>
</html>\n`;
}

export function renderTextResume(view) {
  const { links, headline, summary, focus, sections } = content(view);
  const lines = [contact.name, headline, contact.location, ...links.map(({ url }) => url)];
  for (const p of summary) lines.push('', p);
  if (focus) lines.push('', 'TECHNICAL SKILLS', focus);
  for (const section of sections) {
    lines.push('', section.title.toUpperCase());
    for (const job of section.jobs) {
      lines.push('', [job.company, job.date].filter(Boolean).join('  |  '),
        [job.title, job.place].filter(Boolean).join('  |  '), ...job.bullets.map((b) => `- ${b}`));
    }
  }
  return lines.join('\n') + '\n';
}

// Letter stock. Coordinates below are in points, converted to twips at the Word boundary.
const width = 612;
const height = 792;
const margin = 44;
const usable = width - margin * 2;
const top = 36;
const bottom = 50;
const twips = (pt) => Math.round(pt * 20);
const rightTab = [{ type: TabStopType.RIGHT, position: twips(usable) }];

export async function renderDocxResume(view) {
  const { links, headline, summary, focus, sections } = content(view);
  const run = (text, size = 10.5, color = body, bold = false) =>
    new TextRun({ text, font: 'Arial', size: size * 2, color, bold });
  const para = (children, line, before, options = {}) => new Paragraph({
    children, keepLines: true,
    spacing: { lineRule: LineRuleType.EXACT, line: twips(line), before: twips(before), after: 0 },
    ...options,
  });
  const section = (label) => para([run(label.toUpperCase(), 10, accent, true)], 15, 10, {
    heading: HeadingLevel.HEADING_1, keepNext: true,
    border: { bottom: { style: BorderStyle.SINGLE, size: 5, space: 2, color: rule } },
  });
  const children = [
    para([run(contact.name, 27, ink, true)], 32, 0, { heading: HeadingLevel.TITLE, keepNext: true }),
    para([run(headline, 14, accent, true)], 18, 1, { keepNext: true }),
    para([run(contact.location, 9.5, muted), ...links.flatMap(({ url, label }) => [
      run('    ', 9.5), new ExternalHyperlink({ link: url, children: [
        new TextRun({ text: label, font: 'Arial', size: 19, color: accent, underline: {} }),
      ] }),
    ])], 13, 4, { keepNext: true }),
    ...summary.map((p) => para([run(p)], 13.5, 7)),
  ];
  if (focus) children.push(section('Technical skills'), para([run(focus)], 13, 6));
  for (const { title, jobs } of sections) {
    children.push(section(title));
    for (const job of jobs) {
      children.push(
        para([run(job.company, 12, ink, true), run('\t' + job.date, 9.5, muted)], 15.5, 9,
          { heading: HeadingLevel.HEADING_2, tabStops: rightTab, keepNext: true }),
        para([run(job.title, 10.5, body, true), run(job.place ? '   ' + job.place : '', 9.5, muted)],
          13.5, 0, { keepNext: job.bullets.length > 0 }),
      );
      job.bullets.forEach((bullet, i) => children.push(para([run(bullet)], 13.5, 2, {
        numbering: { reference: 'accomplishments', level: 0 },
        keepNext: i < job.bullets.length - 1,
      })));
    }
  }
  const footer = new Footer({ children: [para([
    run(contact.name, 9, muted), run('\t', 9),
    new TextRun({ children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], size: 18, color: muted }),
  ], 13, 0, { tabStops: rightTab, border: { top: { style: BorderStyle.SINGLE, color: rule, size: 5, space: 4 } } })] });
  return Packer.toBuffer(new Document({
    title: `${contact.name} — ${headline}`, creator: contact.name, lastModifiedBy: contact.name,
    styles: { default: { document: { run: { font: 'Arial', color: body, size: 21 } } } },
    numbering: { config: [{ reference: 'accomplishments', levels: [{
      level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 260, hanging: 245 } }, run: { font: 'Arial', color: accent } },
    }] }] },
    sections: [{
      properties: { page: {
        size: { width: twips(width), height: twips(height) },
        margin: { top: twips(top), bottom: twips(bottom), left: twips(margin), right: twips(margin), footer: 480 },
      } },
      footers: { default: footer }, children,
    }],
  }));
}

export async function renderPdfResume(view) {
  const { links, headline, summary, focus, sections } = content(view);
  const doc = new PDFDocument({
    size: 'LETTER', bufferPages: true, margins: { left: margin, right: margin, top, bottom },
    info: { Title: `${contact.name} — ${headline}`, Author: contact.name },
  });
  const bytes = [];
  const result = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => bytes.push(chunk));
    doc.on('error', reject);
    doc.on('end', () => resolve(Buffer.concat(bytes)));
  });
  const style = (size, color, bold = false) => doc.font(bold ? 'Helvetica-Bold' : 'Helvetica')
    .fontSize(size).fillColor('#' + color);
  const divider = (y) => doc.moveTo(margin, y).lineTo(width - margin, y)
    .lineWidth(.65).strokeColor('#' + rule).stroke();
  const room = (points) => {
    if (doc.y + points > height - bottom && doc.y > top) doc.addPage();
  };
  const bodyOptions = { width: usable, lineGap: 1.5 };
  const bulletOptions = { ...bodyOptions, width: usable - 13 };
  const heading = (name) => {
    if (doc.y > top) doc.y += 11;
    style(10, accent, true).text(name.toUpperCase(), margin, doc.y, { characterSpacing: .8 });
    divider(doc.y + 2);
    doc.y += 9;
  };

  style(27, ink, true).text(contact.name);
  style(14, accent, true).text(headline, margin, doc.y + 2, { width: usable });
  const line = doc.y + 5;
  style(9.5, muted).text(contact.location, margin, line, { lineBreak: false });
  let linkX = doc.x + 14;
  for (const { label, url } of links) {
    const labelWidth = style(9.5, accent).widthOfString(label);
    doc.text(label, linkX, line, { width: labelWidth + 2, link: url, underline: true });
    linkX += labelWidth + 14;
  }
  doc.y = line + 18;
  for (const p of summary) {
    style(10.5, body).text(p, margin, doc.y, bodyOptions);
    doc.y += 5;
  }
  if (focus) {
    room(33 + style(10.5, body).heightOfString(focus, bodyOptions));
    heading('Technical skills');
    style(10.5, body).text(focus, margin, doc.y, bodyOptions);
  }

  for (const { title, jobs } of sections) {
    for (const [i, job] of jobs.entries()) {
      const titleWidth = style(10.5, body, true).widthOfString(job.title) + 10;
      const separatePlace = titleWidth + style(9.5, muted).widthOfString(job.place) > usable;
      const bulletHeights = job.bullets.map((b) => 2 + style(10.5, body).heightOfString(b, bulletOptions));
      const headingHeight = (i === 0 ? 33 : 10) + 29 + (separatePlace ? 13 : 0);
      const blockHeight = headingHeight + bulletHeights.reduce((a, b) => a + b, 0);
      // Keep ordinary entries together. For an unusually long job, move at a bullet boundary.
      room(blockHeight <= height - top - bottom ? blockHeight : headingHeight + (bulletHeights[0] ?? 0));
      if (i === 0) heading(title);
      else if (doc.y > top) doc.y += 10;
      const y = doc.y;
      style(12, ink, true).text(job.company, margin, y, { width: usable - 117 });
      const roleY = doc.y + 1;
      style(9.5, muted).text(job.date, margin, y + 2, { width: usable, align: 'right' });
      style(10.5, body, true).text(job.title, margin, roleY, { width: usable });
      if (job.place) {
        const placeY = separatePlace ? doc.y : roleY + 1;
        style(9.5, muted).text(job.place, separatePlace ? margin : margin + titleWidth, placeY, { lineBreak: false });
        if (separatePlace) doc.y += 12;
      }
      doc.y = Math.max(doc.y, roleY + 13);
      for (const [b, text] of job.bullets.entries()) {
        room(bulletHeights[b]);
        const bulletY = doc.y + 2;
        style(10.5, accent).text('•', margin + 1, bulletY, { lineBreak: false });
        style(10.5, body).text(text, margin + 13, bulletY, bulletOptions);
      }
    }
  }
  const { count } = doc.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    divider(height - 40);
    style(9, muted).text(contact.name, margin, height - 34, { lineBreak: false });
    style(9, muted).text(`${i + 1} / ${count}`, margin, height - 34, { width: usable, align: 'right' });
  }
  doc.end();
  return result;
}
