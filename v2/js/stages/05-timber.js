// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 5. 木材 - エネルギーの変容（パラメトリック表現）
export function drawTimber(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(5);
    
    const forestZone = center - 50 - gp * 10; // gpで左に広がる
    const cityZone = center + 50 + gp * 10;   // gpで右に広がる
    
    // === 左側: 森の生命エネルギー ===
    
    // 岩手山のシルエット（背景）
    const mountainBase = 250;
    const mountainPeak = 50 + (1 - gp * 0.5) * 40; // gpで山の高さが大きく変化
    const mountainWidth = 35 + gp * 15; // gpで山の幅が変化
    
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(forestZone - mountainWidth, mountainBase);
    // 左斜面（パラメトリック曲線）
    for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = forestZone - mountainWidth + t * mountainWidth;
        const y = mountainBase - Math.pow(t, 0.7) * (mountainBase - mountainPeak);
        const noise = perlin.get(i * 0.3, 0.5 + noiseOffset) * on * 5;
        ctx.lineTo(x, y + noise);
    }
    // 右斜面
    for (let i = 0; i <= 20; i++) {
        const t = i / 20;
        const x = forestZone + t * mountainWidth;
        const y = mountainPeak + Math.pow(t, 1.4) * (mountainBase - mountainPeak);
        const noise = perlin.get((20 + i) * 0.3, 0.5 + noiseOffset) * on * 8;
        ctx.lineTo(x, y + noise);
    }
    ctx.stroke();
    
    // 唐松の生命パルス（同心円の波動）
    const treePosY = 150 + on * 8; // 位置を上げて大きな年輪も収まるように
    const pulseWaves = Math.floor(5 + gp * 10 + on * 3); // gp, onで波の数が変化
    
    for (let i = 0; i < pulseWaves; i++) {
        const t = i / pulseWaves;
        const radius = (5 + i * 7 + gp * 4) * weight; // 半径を大きく
        const opacity = 1 - t * 0.6;
        
        ctx.lineWidth = 0.4 + opacity * (1 + gp * 0.5 + on * 0.3); // on でも太さ変化
        ctx.beginPath();
        
        const segments = 32;
        for (let j = 0; j <= segments; j++) {
            const angle = (j / segments) * Math.PI * 2;
            // onが低いと整った円、高いと有機的に
            const noise = perlin.get(
                Math.cos(angle) * i * 0.2 + noiseOffset,
                Math.sin(angle) * i * 0.2
            ) * on * on * 5;
            
            const r = radius + noise;
            const x = forestZone + r * Math.cos(angle);
            const y = treePosY + r * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // 針葉の放射パターン（唐松特有）
    const needleCount = Math.floor(8 + gp * 15 + on * 5); // gp, onで針葉の数が変化
    
    for (let i = 0; i < needleCount; i++) {
        const angle = (i / needleCount) * Math.PI * 2;
        const length = 10 + gp * 15 + on * 8; // gp, onで長さが変化
        
        // フーリエ級数的な波（針葉の繊細さ）
        ctx.lineWidth = 0.2 + seededRandom() * (0.3 + gp * 0.3 + on * 0.2); // gp, onで太さ変化
        ctx.beginPath();
        
        const segments = 15;
        for (let j = 0; j <= segments; j++) {
            const t = j / segments;
            const r = length * t;
            
            // 複数の周波数を重ね合わせ
            const wave = Math.sin(t * Math.PI * 4) * 2 * on +
                        Math.sin(t * Math.PI * 8) * 1 * on;
            
            const x = forestZone + (r + wave) * Math.cos(angle);
            const y = treePosY + (r + wave) * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // 秋の黄葉（波のパターン）
    const autumnWaves = Math.floor(3 + gp * 6 + on * 4); // gp, onで波の数が変化
    
    for (let i = 0; i < autumnWaves; i++) {
        const baseY = 120 + i * (18 - gp * 5); // gpで間隔が変化
        const amplitude = 6 + gp * 10 + on * 5; // gp, onで振幅が変化
        const frequency = 0.15 + i * 0.05;
        
        ctx.lineWidth = 0.4 + i * 0.2;
        ctx.beginPath();
        
        for (let x = forestZone - 30; x <= forestZone + 30; x += 2) { // 範囲を縮小
            const y = baseY + amplitude * Math.sin(x * frequency + i);
            const noise = perlin.get(x * 0.05, i * 0.3) * on * 5;
            
            if (x === forestZone - 40) ctx.moveTo(x, y + noise);
            else ctx.lineTo(x, y + noise);
        }
        ctx.stroke();
    }
    
    // === 中央: 変容のエネルギー流 ===
    
    // 北上川のような流れ（ベジェ曲線）
    const flowCount = Math.floor(15 + gp * 40 * weight);
    
    for (let i = 0; i < flowCount; i++) {
        const startY = 50 + (i / flowCount) * 200;
        const curvature = (seededRandom() - 0.5) * 40 * on;
        
        ctx.lineWidth = 0.2 + seededRandom() * (0.8 * gp);
        ctx.beginPath();
        ctx.moveTo(forestZone + 20, startY);
        
        // 3次ベジェ曲線でエネルギーの流れ
        const cp1x = forestZone + 30;
        const cp1y = startY + curvature;
        const cp2x = cityZone - 30;
        const cp2y = startY - curvature;
        const endX = cityZone - 20;
        const endY = startY + (seededRandom() - 0.5) * 20;
        
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
        ctx.stroke();
    }
    
    // 粒子の再構成（変容の瞬間）
    const particles = Math.floor(30 + gp * 80);
    
    for (let i = 0; i < particles; i++) {
        const t = i / particles;
        const x = center + (seededRandom() - 0.5) * 30;
        const y = 60 + t * 190;
        
        // 螺旋運動する粒子
        const spiralAngle = t * Math.PI * 4;
        const spiralRadius = (seededRandom() - 0.5) * 15 * on;
        const px = x + spiralRadius * Math.cos(spiralAngle);
        const py = y;
        
        const size = 0.5 + seededRandom() * 1.5 * gp;
        
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // パラメトリック時間軸（正弦波の重ね合わせ）
    const timeWaves = Math.floor(3 + gp * 7);
    
    for (let wave = 0; wave < timeWaves; wave++) {
        const amplitude = 15 + wave * 3;
        const frequency = 0.08 + wave * 0.02;
        const phase = wave * (Math.PI / 3);
        
        ctx.lineWidth = 0.3 + wave * 0.15;
        ctx.beginPath();
        
        for (let y = 50; y <= 250; y += 2) {
            const x = center + amplitude * Math.sin(y * frequency + phase);
            
            if (y === 50) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // === 右側: 街での新しい生命 ===
    
    // 木目のパラメトリック表現（サイン波の合成）
    const grainLayers = Math.floor(20 + gp * 40);
    
    for (let i = 0; i < grainLayers; i++) {
        const y = 80 + (i / grainLayers) * 160; // 範囲を調整
        
        ctx.lineWidth = 0.2 + (i % 5 === 0 ? 0.4 : 0);
        ctx.beginPath();
        
        for (let x = cityZone - 35; x <= cityZone + 35; x += 1) { // 範囲を縮小
            const freq1 = 0.3;
            const freq2 = 0.8;
            const amp1 = 3 * on;
            const amp2 = 1.5 * on;
            
            const wave = amp1 * Math.sin(x * freq1 + i * 0.1) +
                        amp2 * Math.sin(x * freq2 + i * 0.2);
            
            const finalY = y + wave;
            
            if (x === cityZone - 40) ctx.moveTo(x, finalY);
            else ctx.lineTo(x, finalY);
        }
        ctx.stroke();
    }
    
    // 幾何学的な家具パターン
    const furniturePatterns = Math.floor(2 + gp * 4);
    
    for (let i = 0; i < furniturePatterns; i++) {
        const py = 100 + i * 50;
        const size = 20 + gp * 15;
        
        // 黄金比的な配置
        const phi = (1 + Math.sqrt(5)) / 2;
        const smallSize = size / phi;
        
        ctx.lineWidth = 1;
        ctx.beginPath();
        
        // 矩形の入れ子（フィボナッチ的）
        ctx.rect(cityZone - size / 2, py, size, size / phi);
        ctx.rect(cityZone - size / 2, py, smallSize, smallSize);
        ctx.stroke();
        
        // 対角線（構造の美）
        ctx.lineWidth = 0.4;
        ctx.beginPath();
        ctx.moveTo(cityZone - size / 2, py);
        ctx.lineTo(cityZone + size / 2, py + size / phi);
        ctx.moveTo(cityZone + size / 2, py);
        ctx.lineTo(cityZone - size / 2, py + size / phi);
        ctx.stroke();
    }
    
    // 生命エネルギーの継続（炭素固定の波動）
    const carbonWaves = Math.floor(8 + gp * 15);
    
    for (let i = 0; i < carbonWaves; i++) {
        const angle = (i / carbonWaves) * Math.PI;
        const radius = 25 + i * 3;
        
        ctx.lineWidth = 0.3 + (carbonWaves - i) * 0.05;
        ctx.beginPath();
        
        const segments = 20;
        for (let j = 0; j <= segments; j++) {
            const t = j / segments;
            const a = angle + t * Math.PI;
            const r = radius + Math.sin(t * Math.PI * 3) * 3 * on;
            
            const x = cityZone + r * Math.cos(a);
            const y = 240 + r * Math.sin(a);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // === 循環の完結: 森→街→森 ===
    
    // 大きな循環の弧（対数螺旋的）
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    
    const arcSegments = 50;
    for (let i = 0; i <= arcSegments; i++) {
        const t = i / arcSegments;
        
        // 街から森へ還る軌跡（カテナリー曲線的）
        const x = cityZone + (forestZone - cityZone) * t;
        const sag = Math.sin(t * Math.PI) * 25;
        const y = 265 + sag;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // 循環を示す記号（∞）
    ctx.font = '12px serif';
    ctx.fillText('∞', center - 5, 278);
}
