// 旧版（ルートの index.html）と新版（v2/）の図柄が一致するかを、描画命令の単位で照合する。
// 使い方: node tools/verify.mjs [ランダム件数=150]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';
import { isDeepStrictEqual } from 'node:util';
import { RecordingContext } from '../v2/js/recorder.js';
import { recordStage, buildSvg } from '../v2/js/render.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const lines = readFileSync(join(root, 'legacy-2025.html'), 'utf8').split('\n');
const from = lines.findIndex(l => /^        let growthPower = 70;/.test(l));
const to = lines.findIndex(l => /^        function generateAllPatterns\(/.test(l));
const legacySrc = lines.slice(from, to).join('\n');

// 旧版のスクリプトを、DOM の無い箱の中で動かす
const noop = () => {};
const el = () => ({ addEventListener: noop, value: 0, textContent: '', classList: { add: noop, remove: noop }, style: {} });
const sandbox = { document: { getElementById: el, querySelectorAll: () => [], addEventListener: noop }, window: { addEventListener: noop }, alert: noop, console, Math };
vm.createContext(sandbox);
vm.runInContext(legacySrc, sandbox);
vm.runInContext(`function __legacy(stage, g, o, t, rec) {
    growthPower = g; organicNature = o; timeFlow = t;
    resetPerlinNoise(); setSeed(42); noiseOffset = seededRandom() * 10000;
    let error = null;
    try { generatePattern({ getContext: () => rec }, stage, g, o, t); } catch (e) { error = String(e); }
    return error;
}`, sandbox);

function legacyOps(stage, g, o, t) {
    const rec = new RecordingContext(300, 300);
    const error = sandbox.__legacy(stage, g, o, t, rec);
    return { ops: rec.ops, error };
}

// 照合する組み合わせ：プリセット3つ＋格子＋ランダム（再現できる乱数）
const combos = [[40, 30, -30], [90, 80, 50], [70, 60, 0]];
for (const g of [0, 25, 50, 75, 100]) for (const o of [0, 50, 100]) for (const t of [-100, -50, 0, 50, 100]) combos.push([g, o, t]);
let r = 7;
const rnd = () => (r = (r * 1103515245 + 12345) % 2147483648) / 2147483648;
const nRandom = Number(process.argv[2] ?? 150);
for (let i = 0; i < nRandom; i++) combos.push([Math.floor(rnd() * 101), Math.floor(rnd() * 101), Math.floor(rnd() * 201) - 100]);

let same = 0, diff = 0, legacyErrors = 0, newErrors = 0;
const laser = Array.from({ length: 10 }, () => ({ clipped: 0, stray: 0, faint: 0, texts: 0, thinnest: Infinity, maxLen: 0, maxLines: 0 }));
for (const [g, o, t] of combos) {
    for (let stage = 1; stage <= 9; stage++) {
        const L = legacyOps(stage, g, o, t);
        const N = recordStage(stage, { growthPower: g, organicNature: o, timeFlow: t });
        if (L.error) legacyErrors++;
        if (N.error) newErrors++;
        if (isDeepStrictEqual(L.ops, N.ops)) same++;
        else {
            diff++;
            if (diff <= 5) console.log(`不一致: stage ${stage} gp${g} on${o} tf${t} (旧 ${L.ops.length} 命令 / 新 ${N.ops.length} 命令)`);
        }
        const { check, svg } = buildSvg(N.ops);
        const s = laser[stage];
        if (check.clipped) s.clipped++;
        // 切り落とした折れ線（M/L/Z だけのパス）の座標が 0〜300 に収まっているか
        for (const [, d] of svg.matchAll(/ d="([^"]*)"/g)) {
            if (/[AQC]/.test(d)) continue;
            if (d.match(/-?\d+(\.\d+)?/g).some(v => Number(v) < 0 || Number(v) > 300)) s.stray++;
        }
        if (check.faint) s.faint++;
        if (check.texts) s.texts++;
        s.thinnest = Math.min(s.thinnest, check.thinnestMm ?? Infinity);
        s.maxLen = Math.max(s.maxLen, check.lengthMm);
        s.maxLines = Math.max(s.maxLines, check.lines);
    }
}
console.log(`\n照合 ${combos.length} 通り × 9 物語 = ${same + diff} 枚：一致 ${same}、不一致 ${diff}`);
console.log(`描画エラー：旧版 ${legacyErrors} 枚、新版 ${newErrors} 枚`);
console.log('\nレーザー用データの点検（全組み合わせのうち）');
console.log('物語 | 面の外を切り落とした | 切り落とし後も外に残る座標 | 半透明の線がある | 文字がある | 最も細い線(mm) | 線の総延長 最大(m) | 線の本数 最大');
for (let st = 1; st <= 9; st++) {
    const s = laser[st];
    console.log(`${st} | ${s.clipped} | ${s.stray} | ${s.faint} | ${s.texts} | ${s.thinnest.toFixed(3)} | ${(s.maxLen / 1000).toFixed(1)} | ${s.maxLines}`);
}
console.log(`（各列の数は ${combos.length} 通り中の件数）`);
process.exit(diff ? 1 : 0);
