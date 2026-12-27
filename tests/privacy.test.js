import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('both public registries exclude unpublished paths, even when marked published:true', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-privacy-registry-'));
  try {
    fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}');
    const profiles = path.join(ROOT, 'src/data/resume/profiles');
    fs.cpSync(profiles, path.join(root, 'profiles'), { recursive: true });
    fs.mkdirSync(path.join(root, 'profiles/generated'), { recursive: true });
    for (const file of ['leak.json', 'generated/leak.json']) {
      fs.writeFileSync(path.join(root, 'profiles', file), JSON.stringify({ id: 'private-draft', published: true }));
    }
    for (const target of ['browser', 'node']) {
      const output = execFileSync(process.execPath, ['--input-type=module', '-e',
        `import { ProfileRegistry } from './profiles/profileData.${target}.js'; console.log(JSON.stringify(ProfileRegistry));`], { cwd: root }).toString();
      const registry = JSON.parse(output);
      assert.equal(registry.defaultProfileId, 'code-monkey');
      assert.deepEqual(registry.all.map(p => p.id), [
        'code-monkey', 'senior-dotnet', 'ai-systems', 'backend-modernization',
        'desktop-winforms', 'fullstack-dotnet', 'solution-architect',
      ]);
      assert.equal(registry.byId['private-draft'], undefined);
    }
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('draft and recovery paths are ignored while the placeholder is tracked', () => {
  for (const file of [
    'src/data/resume/profiles/generated/new-draft.json',
    'private/resume-profiles/new-draft.json',
    'private/recovered-generated-profiles/old-draft.json',
    'private/resume-exports/new-draft/resume.pdf',
  ]) {
    const ignored = execFileSync('git', ['check-ignore', '--no-index', file], { cwd: ROOT }).toString().trim();
    assert.equal(ignored, file);
  }
  assert.equal(execFileSync('git', ['ls-files', 'src/data/resume/profiles/generated/.gitkeep'], { cwd: ROOT }).toString().trim(), 'src/data/resume/profiles/generated/.gitkeep');
});

test('recovery preserves exact bytes and refuses to overwrite a changed local draft', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-privacy-recovery-'));
  try {
    fs.mkdirSync(path.join(root, 'scripts'));
    fs.copyFileSync(path.join(ROOT, 'scripts/recover-resume-drafts.js'), path.join(root, 'scripts/recover-resume-drafts.mjs'));
    const source = path.join(root, 'src/data/resume/profiles/generated');
    fs.mkdirSync(source, { recursive: true });
    const bytes = Buffer.from('{\n  "id": "old-draft", "published": false\n}\n');
    fs.writeFileSync(path.join(source, 'old-draft.json'), bytes);
    const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
    git('init'); git('add', '.');
    git('-c', 'user.name=Privacy Test', '-c', 'user.email=privacy@example.invalid', 'commit', '-m', 'fixture');
    const run = () => execFileSync(process.execPath, ['scripts/recover-resume-drafts.mjs', '--ref', 'HEAD'], { cwd: root, stdio: 'pipe' });
    run(); run();
    const recovered = path.join(root, 'private/recovered-generated-profiles/old-draft.json');
    assert.deepEqual(fs.readFileSync(recovered), bytes);
    fs.writeFileSync(recovered, 'my local edits');
    assert.throws(run, /Refusing to overwrite/);
    assert.equal(fs.readFileSync(recovered, 'utf8'), 'my local edits');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('recovery rejects symlinked parents, draft files, and manifests before copying bytes', () => {
  for (const linkTarget of ['private', 'recovery-directory', 'draft', 'dangling-draft', 'manifest']) {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'resume-privacy-symlink-'));
    try {
      fs.mkdirSync(path.join(root, 'scripts'));
      fs.copyFileSync(path.join(ROOT, 'scripts/recover-resume-drafts.js'), path.join(root, 'scripts/recover-resume-drafts.mjs'));
      const source = path.join(root, 'src/data/resume/profiles/generated');
      fs.mkdirSync(source, { recursive: true });
      const bytes = Buffer.from('{"id":"synthetic-private-draft","published":false}\n');
      fs.writeFileSync(path.join(source, 'old-draft.json'), bytes);
      const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
      git('init'); git('add', '.');
      git('-c', 'user.name=Privacy Test', '-c', 'user.email=privacy@example.invalid', 'commit', '-m', 'fixture');
      const commit = git('rev-parse', 'HEAD').toString().trim();
      const publicDir = path.join(root, 'public');
      fs.mkdirSync(publicDir);
      const privateDir = path.join(root, 'private');
      const destination = path.join(privateDir, 'recovered-generated-profiles');
      if (linkTarget === 'private') {
        fs.symlinkSync(publicDir, privateDir, 'dir');
      } else {
        fs.mkdirSync(privateDir);
        if (linkTarget === 'recovery-directory') {
          fs.symlinkSync(publicDir, destination, 'dir');
        } else {
          fs.mkdirSync(destination);
          const target = path.join(publicDir, 'target.json');
          if (linkTarget !== 'dangling-draft') fs.writeFileSync(target, bytes);
          const leaf = linkTarget === 'manifest' ? `recovery-${commit}.json` : 'old-draft.json';
          fs.symlinkSync(target, path.join(destination, leaf), 'file');
        }
      }
      const before = fs.readdirSync(publicDir);
      assert.throws(() => execFileSync(process.execPath,
        ['scripts/recover-resume-drafts.mjs', '--ref', 'HEAD'], { cwd: root, stdio: 'pipe' }), /not a symlink/, linkTarget);
      assert.deepEqual(fs.readdirSync(publicDir), before, linkTarget);
      for (const file of before) assert.deepEqual(fs.readFileSync(path.join(publicDir, file)), bytes);
      if (linkTarget === 'manifest') assert.equal(fs.existsSync(path.join(destination, 'old-draft.json')), false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  }
});
