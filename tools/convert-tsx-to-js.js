#!/usr/bin/env node
const glob = require('glob');
const fs = require('fs-extra');
const path = require('path');
const sucrase = require('sucrase');

const root = process.cwd();

console.log('Scanning for .tsx files in', path.join(root, 'src'));

const matches = glob.sync('src/**/*.tsx', { cwd: root });
if (!matches.length) {
  console.log('No .tsx files found.');
  process.exit(0);
}

matches.forEach((relPath) => {
  const srcPath = path.join(root, relPath);
  const outPath = srcPath.replace(/\.tsx$/, '.jsx');
  try {
    const input = fs.readFileSync(srcPath, 'utf8');
    const result = sucrase.transform(input, { transforms: ['typescript', 'jsx'] });
    fs.outputFileSync(outPath, result.code, 'utf8');
    fs.removeSync(srcPath);
    console.log(`Converted: ${relPath} -> ${path.relative(root, outPath)}`);
  } catch (err) {
    console.error(`Failed to convert ${relPath}:`, err.message || err);
  }
});

console.log('Conversion complete.');
