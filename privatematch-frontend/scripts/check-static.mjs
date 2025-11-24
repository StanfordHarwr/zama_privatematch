import * as fs from 'fs';

const target = fs.existsSync('./next.config.mjs') ? './next.config.mjs' : './next.config.ts';
const content = fs.readFileSync(target, 'utf-8');
if (!/output:\s*'export'/.test(content)) {
  console.error(`${target} must set output: 'export'`);
  process.exit(1);
}
if (!/images:\s*\{\s*unoptimized:\s*true\s*\}/.test(content)) {
  console.error(`${target} must set images.unoptimized: true`);
  process.exit(1);
}
if (!/trailingSlash:\s*true/.test(content)) {
  console.error(`${target} must set trailingSlash: true`);
  process.exit(1);
}
console.log('Static export checks passed.');


