// 見比べページ用に、旧版 index.html の描画部分をそのまま包んだ v2/compare/legacy.js を作る。
// 使い方: node tools/build-legacy.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lines = readFileSync(join(root, 'legacy-2025.html'), 'utf8').split('\n');
const from = lines.findIndex(l => /^        let growthPower = 70;/.test(l));
const to = lines.findIndex(l => /^        function generateAllPatterns\(/.test(l));
const chunk = lines.slice(from, to).join('\n');

const out = `// 自動生成: tools/build-legacy.mjs が旧版 index.html の描画部分をそのまま包んだもの（見比べ専用）。
window.createLegacy = function () {
    var document = {
        getElementById: function () { return { addEventListener: function () {}, value: 0, textContent: '', classList: { add: function () {}, remove: function () {} }, style: {} }; },
        querySelectorAll: function () { return []; },
        addEventListener: function () {}
    };
${chunk}
        var drawers = [null, drawSeed, drawSprout, drawSapling, drawGrowth, drawTimber, drawProcessing, drawScrap, drawRegeneration, drawFuture];
        function prepare(g, o, t) {
            growthPower = g; organicNature = o; timeFlow = t;
            resetPerlinNoise(); setSeed(42); noiseOffset = seededRandom() * 10000;
        }
        return {
            // 旧版 generateAllPatterns と同じ手順で 1 枚描く
            draw: function (canvas, stage, g, o, t) { prepare(g, o, t); generatePattern(canvas, stage, g, o, t); },
            // 旧版 generateSVG と同じ手順（canvas2svg）で SVG を作る
            svg: function (stage, g, o, t) {
                prepare(g, o, t);
                var ctx = new C2S(300, 300);
                ctx.strokeStyle = 'black'; ctx.fillStyle = 'black'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                var w = 1 + ((t / 100) * (stage - 5) / 3);
                ctx.save();
                drawers[stage](ctx, 150, Math.pow(g / 100, 1.3), Math.pow(o / 100, 0.8), w);
                var s = ctx.getSerializedSvg();
                s = s.replace(/<svg[^>]*>/, '<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="39mm" height="39mm" viewBox="0 0 300 300">');
                return s.replace(/\\s*paint-order="[^"]*"/g, '');
            }
        };
};
`;
writeFileSync(join(root, 'v2/compare/legacy.js'), out);
console.log('ok', chunk.split('\n').length, 'lines');
