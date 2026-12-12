// 旧版 index.html から 9 つの描画関数と物語テキストを「一字一句そのまま」取り出し、
// v2/js/stages/*.js と v2/js/stories.js を生成する。
// 使い方: node tools/extract-stages.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(join(root, 'legacy-2025.html'), 'utf8');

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
let stories = '// 自動生成: 旧版 index.html の物語テキストを取り出し、下の「改良」だけを入れたもの。\n\n';
for (const c of consts) {
  stories += 'export ' + extractBlock(new RegExp(`^        const ${c} = \\[`)).replace(/^\/\/[^\n]*\n/, '') + '\n\n';
}
// 改良：年数はワークショップ資料（v4）の「何十年」に揃える（旧版の「80年」は一次の出典が無い）。
// 気候が刻まれるのは樹皮ではなく年輪なので、そこも直す。
const edits = [
  ['春夏秋冬、80年分の気候が樹皮に刻まれていく', '春夏秋冬、何十年分の気候が年輪に刻まれていく'],
  ['年輪は宿り、80年の記憶が', '年輪は宿り、何十年もの記憶が'],
  // 2026-12-12 提出前の見直し：言い過ぎ・俗説・コードと合わない記述を直す（図柄は変えない）。
  ['黄金比φ（1.618…）は、宇宙の美の法則そのものです。', '黄金比φ（1.618…）は、ヒマワリの種のならびなど、多くの植物に見られる比です。'],
  ['1000個以上の粒子で可視化', 'たくさんの粒子で可視化'],
  ['実際の気候データに基づく周期関数を重ね合わせることで', '気候の波をまねた周期関数を重ね合わせることで'],
  ['グリッドシステム vs ランダムウォーク', 'グリッドシステムとランダムウォーク'],
  ['重力に従って舞い落ちる軌跡は、放物線（ベジェ曲線）を描きます。ガリレオが発見した法則—すべての物体は等しく落下する。', '舞い落ちる軌跡を、ベジェ曲線で描きます。ガリレオは、空気の抵抗がなければ、重い物も軽い物も同じように落ちることを示しました。'],
  ['木々をつなぎ、養分を分配する「インターネット」です。', '木々をつなぎ、養分をやりとりする「インターネット」にたとえられます。'],
  ['オウムガイの殻、銀河の腕、台風の渦—すべてが同じ形。', 'オウムガイの殻、銀河の腕、台風の渦—どれも、よく似たらせんを描く。'],
  ['オウムガイ、銀河、台風、DNAの二重螺旋—スケールが変わっても同じパターンが現れる「自己相似形（フラクタル）」。黄金比（φ = 1.618…）は、ヒマワリの種の配置、オウムガイの殻、そして銀河の渦巻きにも現れる普遍的比率。', 'オウムガイ、銀河、台風—大きさが変わっても同じ形がくり返される「自己相似形」。黄金比（φ = 1.618…）は、ヒマワリの種の配置などに現れる比です。'],
];
for (const [from, to] of edits) {
  if (!stories.includes(from)) throw new Error('改良の元の文が見つからない: ' + from);
  stories = stories.replace(from, to);
}
writeFileSync(join(root, 'v2/js/stories.js'), stories);
console.log('ok');
