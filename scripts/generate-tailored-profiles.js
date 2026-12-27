// Human CLI compatibility wrapper over the same private service used by assistants.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resumeService, errorResponse } from './resume-tool.js';
import { ResumeToolError } from './lib/resume-selection.js';

const filename = fileURLToPath(import.meta.url);
const root = path.resolve(path.dirname(filename), '..');

// Resolve the full batch before sending anything. Distinct job filenames can
// collapse to the same slug, and an earlier job may already own that slug.
export async function prepareJobs(jobs, options, service = resumeService) {
  const plan = [];
  const ids = new Set();
  for (const job of new Set(jobs)) {
    const prepared = (await service.execute({ version: 1, action: 'prepare', job, ...options })).result;
    const { id, draftPath } = prepared;
    if (ids.has(id)) {
      throw new ResumeToolError('DRAFT_CONFLICT', `Multiple jobs map to "${id}". Use distinct IDs through resume:tool. No requests were sent.`);
    }
    ids.add(id);
    const skip = Boolean(fs.lstatSync(draftPath, { throwIfNoEntry: false }));
    if (skip) {
      const existing = (await service.execute({ version: 1, action: 'validate', id })).result;
      if (existing.job.filename !== job || existing.job.sha256 !== prepared.job.sha256) {
        throw new ResumeToolError('DRAFT_CONFLICT', `Draft "${id}" belongs to another job or revision. Use a new ID through resume:tool. No requests were sent.`);
      }
    }
    plan.push({ job, prepared, skip });
  }
  return plan;
}

async function main() {
  const args = process.argv.slice(2);
  if (!args.length || args.includes('--help')) {
    console.log('Usage: npm run generate:tailored-profiles -- [--provider openai|gemini] [--model <id>] [--reasoning high] <job.md> [another.txt]');
    console.log('Use --all to explicitly select every local job description. Matching drafts are skipped. Conflicting IDs stop the batch before any request.');
    console.log('Sends selected JDs and canonical sources to the chosen provider; generates private source-backed selections. No site build or publication.');
    return;
  }
  const files = [];
  const options = { provider: process.env.RESUME_PROVIDER || 'openai' };
  let all = false;
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--all') all = true;
    else if (['--provider', '--model', '--reasoning', '--max-output-tokens'].includes(arg)) {
      const value = args[++i];
      if (!value || value.startsWith('--')) throw new ResumeToolError('INVALID_REQUEST', 'Missing flag value.');
      const key = arg === '--max-output-tokens' ? 'maxOutputTokens' : arg.slice(2);
      options[key] = key === 'maxOutputTokens' ? Number(value) : value;
    } else if (arg.startsWith('-')) throw new ResumeToolError('INVALID_REQUEST', 'Unknown flag.');
    else files.push(arg);
  }
  if (all && files.length) throw new ResumeToolError('INVALID_REQUEST', 'Choose filenames or --all, not both.');
  options.model ??= options.provider === 'openai' ? process.env.OPENAI_MODEL : process.env.GEMINI_MODEL?.replace(/^models\//, '');
  options.reasoning ??= process.env.OPENAI_REASONING_EFFORT;
  for (const key of Object.keys(options)) if (options[key] === undefined) delete options[key];
  const jobs = all ? (await resumeService.execute({ version: 1, action: 'list_jobs' })).result.jobs.map((job) => job.filename) : files;
  if (!jobs.length) throw new ResumeToolError('INVALID_REQUEST', 'No selected job descriptions found. Choose a filename or use --all.');
  for (const { job, prepared, skip } of await prepareJobs(jobs, options)) {
    try {
      if (skip) {
        console.log(`Skipped existing private draft: ${path.relative(root, prepared.draftPath)}`);
        continue;
      }
      const generated = await resumeService.execute({ version: 1, action: 'generate', job, ...options, allowNetwork: true, expectedInputHash: prepared.inputHash });
      console.log(JSON.stringify(generated));
    } catch (error) {
      console.error(JSON.stringify(errorResponse(error)));
      process.exitCode = 1;
    }
  }
}
if (process.argv[1] === filename) main().catch((error) => {
  console.error(JSON.stringify(errorResponse(error)));
  process.exitCode = 1;
});
