// 1枚の図柄を「記録」として作り、画面用（Canvas）とレーザー用（SVG）に出す。
import { params, resetNoise } from './core.js';
import { RecordingContext, replay, toSvgElements } from './recorder.js';
import { drawSeed } from './stages/01-seed.js';
import { drawSprout } from './stages/02-sprout.js';
import { drawSapling } from './stages/03-sapling.js';
import { drawGrowth } from './stages/04-growth.js';
import { drawTimber } from './stages/05-timber.js';
import { drawProcessing } from './stages/06-processing.js';
import { drawScrap } from './stages/07-scrap.js';
import { drawRegeneration } from './stages/08-regeneration.js';
import { drawFuture } from './stages/09-future.js';

export const STAGES = [null, drawSeed, drawSprout, drawSapling, drawGrowth, drawTimber,
    drawProcessing, drawScrap, drawRegeneration, drawFuture];

export const SIZE = 300;          // 描画関数の座標系（300px 四方で決め打ち）
export const CUBE_MM = 39;        // 45mm キューブの C3 面取り後の面
const MM_PER_PX = CUBE_MM / SIZE;

// 記録を作る。旧版 generatePattern と同じ前準備・同じ計算式。
export function recordStage(stage, { growthPower, organicNature, timeFlow } = params) {
    Object.assign(params, { growthPower, organicNature, timeFlow });
    resetNoise();

    const ctx = new RecordingContext(SIZE, SIZE);
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.strokeStyle = 'black';
    ctx.fillStyle = 'black';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const center = SIZE / 2;
    const gpEffect = Math.pow(growthPower / 100, 1.3);
    const onEffect = Math.pow(organicNature / 100, 0.8);
    const weight = 1 + ((timeFlow / 100) * (stage - 5) / 3);

    ctx.save();
    let error = null;
    try {
        STAGES[stage](ctx, center, gpEffect, onEffect, weight);
    } catch (e) {
        // 旧版はここで止まると残りの図柄も描かれなかった。新版はこの1枚だけ途中まで描いて続ける。
        error = e;
        console.error(`stage ${stage} 描画エラー:`, e);
    }
    ctx.restore();
    return { ops: ctx.ops, error };
}

// 画面用：Canvas に描く。画面のきめ（devicePixelRatio）に合わせてくっきり描く。
// solid（既定 true）：半透明の線を不透明で描き、レーザーの焼き上がりに合わせる。
export function paint(canvas, ops, { dpr = 1, cssSize = null, solid = true } = {}) {
    canvas.width = Math.round(SIZE * dpr);
    canvas.height = Math.round(SIZE * dpr);
    if (cssSize) { canvas.style.width = cssSize; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    replay(ops, ctx, { solid });
}

// レーザー用 SVG（Illustrator / LightBurn で開ける形）
export function buildSvg(ops) {
    const { els, stats } = toSvgElements(ops, SIZE, SIZE);
    const svg = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<svg version="1.1" xmlns="http://www.w3.org/2000/svg" width="${CUBE_MM}mm" height="${CUBE_MM}mm" viewBox="0 0 ${SIZE} ${SIZE}">
<g>
${els.join('\n')}
</g>
</svg>
`;
    return {
        svg,
        check: {
            lines: stats.strokes,
            fills: stats.fills,
            texts: stats.texts,
            lengthMm: stats.lengthPx * MM_PER_PX,
            thinnestMm: Number.isFinite(stats.minWidth) ? stats.minWidth * MM_PER_PX : null,
            faint: stats.faint,
            clipped: stats.clipped,
        },
    };
}

export function svgFilename(stage, p = params) {
    return `karamatsu_stage${stage}_gp${p.growthPower}_on${p.organicNature}_tf${p.timeFlow}.svg`;
}
