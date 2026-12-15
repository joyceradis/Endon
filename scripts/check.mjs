import { readFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
const html=readFileSync('public/index.html','utf8');
assert.match(html,/<html lang="pt-BR">/);
assert.match(html,/<title>Endon/);
for(const path of ['styles.css','app.js']){assert.ok(existsSync('public/'+path),path);assert.ok(html.includes('"'+path+'"'),path)}
execFileSync(process.execPath,['--check','public/app.js'],{stdio:'inherit'});
const config=JSON.parse(readFileSync('vercel.json','utf8'));
assert.equal(config.outputDirectory,'public');
assert.equal(config.buildCommand,`node scripts/check.mjs && npm run check && npm test && node scripts/build.mjs && node -e "require('node:fs').cpSync('dist','public/demo',{recursive:true})"`);
console.log('Endon: static checks passed');