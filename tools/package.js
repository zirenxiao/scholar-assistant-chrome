#!/usr/bin/env node
// Builds the Chrome Web Store upload: dist/scholar-assistant-v<version>.zip
//   node tools/package.js          package the last commit (HEAD)
//   node tools/package.js v0.2.0   package a tag or other commit
// Files marked export-ignore in .gitattributes (data/, docs/, store/, test/, tools/, READMEs) are left out,
// and only committed files are included, so commit (and rebuild index/) before packaging.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const ref = process.argv[2] || 'HEAD';
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });

const manifest = JSON.parse(git('show', `${ref}:manifest.json`));
if (git('status', '--porcelain').trim() && ref === 'HEAD') {
  console.warn('Warning: uncommitted changes are NOT included in the package.');
}

const out = path.join(root, 'dist', `scholar-assistant-v${manifest.version}.zip`);
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.rmSync(out, { force: true });
git('archive', '--worktree-attributes', '--format=zip', '-9', '-o', out, ref);

console.log(`${path.relative(root, out)}  v${manifest.version}  ${(fs.statSync(out).size / 1e6).toFixed(2)} MB  (from ${ref})`);
