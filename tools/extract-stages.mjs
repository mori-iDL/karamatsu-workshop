// 旧版 index.html から 9 つの描画関数と物語テキストを「一字一句そのまま」取り出し、
// v2/js/stages/*.js と v2/js/stories.js を生成する。
// 使い方: node tools/extract-stages.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'index.html'), 'utf8');

const stages = [
  ['01-seed', 'drawSeed'], ['02-sprout', 'drawSprout'], ['03-sapling', 'drawSapling'],
  ['04-growth', 'drawGrowth'], ['05-timber', 'drawTimber'], ['06-processing', 'drawProcessing'],
  ['07-scrap', 'drawScrap'], ['08-regeneration', 'drawRegeneration'], ['09-future', 'drawFuture'],
];

// 8 スペース字下げの関数を、対応する閉じ括弧（同じ字下げの "}"）まで切り出す
function extractBlock(startRe) {
  const lines = src.split('\n');
  const start = lines.findIndex(l => startRe.test(l));
  if (start < 0) throw new Error('not found: ' + startRe);
  // 直前のコメント行も含める
  let from = start;
  if (/^        \/\//.test(lines[start - 1])) from = start - 1;
  let end = start + 1;
  while (!/^        [}\]];?\s*$/.test(lines[end])) end++;
  return lines.slice(from, end + 1).map(l => l.replace(/^        /, '')).join('\n');
}

const header = (name) => `// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

`;

for (const [file, fn] of stages) {
  const body = extractBlock(new RegExp(`^        function ${fn}\\(`));
  writeFileSync(join(root, 'v2/js/stages', file + '.js'), header(fn) + body.replace(/^function /m, 'export function ') + '\n');
}

const consts = ['stageNames', 'stageScenes', 'stageMagicTags', 'stageMagicDesc'];
let stories = '// 自動生成: 旧版 index.html の物語テキストを一字一句そのまま取り出したもの。\n\n';
for (const c of consts) {
  stories += 'export ' + extractBlock(new RegExp(`^        const ${c} = \\[`)).replace(/^\/\/[^\n]*\n/, '') + '\n\n';
}
writeFileSync(join(root, 'v2/js/stories.js'), stories);
console.log('ok');
