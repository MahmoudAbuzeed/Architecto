#!/usr/bin/env node
// Walk public/.well-known/agent-skills/*/SKILL.md, compute sha256, regenerate index.json.
// Run as a prebuild hook so the index always matches the SKILL.md content on disk.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BASE_URL = process.env.PUBLIC_BASE_URL ?? 'https://www.archeticto.com';
const SKILLS_DIR = resolve(process.cwd(), 'public/.well-known/agent-skills');
const INDEX_PATH = join(SKILLS_DIR, 'index.json');

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

const skills = readdirSync(SKILLS_DIR)
  .filter((name) => {
    const full = join(SKILLS_DIR, name);
    return statSync(full).isDirectory();
  })
  .map((name) => {
    const skillPath = join(SKILLS_DIR, name, 'SKILL.md');
    const bytes = readFileSync(skillPath);
    const description = bytes.toString('utf8').split('\n').find((l) => l.trim() && !l.startsWith('#'))?.trim() ?? name;
    return {
      name,
      type: 'skill',
      description,
      url: `${BASE_URL}/.well-known/agent-skills/${name}/SKILL.md`,
      sha256: sha256(bytes),
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

const index = {
  $schema: 'https://agentskills.io/schema/v0.2.0/index.schema.json',
  version: '0.2.0',
  skills,
};

writeFileSync(INDEX_PATH, JSON.stringify(index, null, 2) + '\n');
console.log(`[agent-skills] wrote ${skills.length} skill(s) to ${INDEX_PATH}`);
