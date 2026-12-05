// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 8. 再生 - 循環の完結（土へ還り、新たな生命へ）統合版
export function drawRegeneration(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(8);
    
    // === 時間による物語の変化 ===
    // 過去でも豊かな状態を表現するため、時間を大胆にリマップ
    // weight=0で既に半分分解が進んでいる状態から開始
    const timeAdjusted = weight < 1 ? 0.5 + weight * 0.5 : weight;
    
    // timeAdjusted: 0.5〜1.0（過去→現在）: 分解と再生の開始
    // timeAdjusted: 1.0〜2.0（現在→未来）: 完全な再生へ
    const decompositionProgress = Math.min(1, timeAdjusted); // 0.5〜1
    const regenerationProgress = Math.max(0, (timeAdjusted - 0.7) * 2); // 早めに再生開始
    
    const goldenAngle = 137.5 * (Math.PI / 180);
    const phi = (1 + Math.sqrt(5)) / 2;
    
    // === 断片の配置（分解していく端材）- 最初から密集、より多く ===
    const numFragments = Math.floor(35 + gp * 80); // より多く
    const spiralTurns = 4 + gp * 6; // より多くの回転
    
    for (let i = 0; i < numFragments; i++) {
        const t = i / numFragments;
        
        // 黄金角による螺旋配置（最初から中心に近い）
        const angle = t * spiralTurns * Math.PI * 2;
        const maxDist = 70 * Math.max(0.2, 1 - decompositionProgress * 0.8); // より小さく
        const startDist = maxDist * (0.5 + t * 0.5); // より中心に
        
        const noise = perlin.get(i * 0.3, angle * 0.2 + noiseOffset) * on * 6;
        const startX = center + (startDist + noise) * Math.cos(angle);
        const startY = center + (startDist + noise) * Math.sin(angle);
        
        // === 断片（分解で小さくなる） ===
        const fragmentSize = (2 + gp * 7) * (1 - decompositionProgress * 0.6);
        const fragmentRings = Math.floor(2 + gp * 3);
        
        // 透明度（分解で薄くなる）
        const fragmentOpacity = 0.4 + (1 - decompositionProgress) * 0.6;
        
        ctx.save();
        ctx.translate(startX, startY);
        ctx.rotate(angle);
        
        for (let j = 0; j < fragmentRings; j++) {
            const r = (j + 1) * (fragmentSize / fragmentRings);
            ctx.strokeStyle = `rgba(0, 0, 0, ${fragmentOpacity})`;
            ctx.lineWidth = 0.3 + (1 - decompositionProgress) * 0.3;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
        
        // === 中心への養分の流れ（有機的な曲線）- より濃く、太く、常に表示 ===
        if (decompositionProgress > 0) { // 常に表示
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.25 + decompositionProgress * 0.45})`; // より濃く
            ctx.lineWidth = 0.4 + decompositionProgress * (0.9 + gp * 1.5); // より太く
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            
            const flowSegments = 15;
            for (let j = 1; j <= flowSegments; j++) {
                const ft = j / flowSegments;
                const currentAngle = angle - ft * spiralTurns * Math.PI * 0.4;
                const currentDist = startDist * (1 - ft * decompositionProgress);
                const flowNoise = perlin.get(i * 0.2 + ft * 4, currentAngle + noiseOffset) * on * 8;
                
                const x = center + (currentDist + flowNoise) * Math.cos(currentAngle);
                const y = center + (currentDist + flowNoise) * Math.sin(currentAngle);
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }
    
    ctx.strokeStyle = 'black'; // リセット
    
    // === 土壌微生物のパーティクル（分解を促進）- より多く、常に表示 ===
    if (decompositionProgress > 0) { // 常に表示
        const numMicrobes = Math.floor(80 + gp * 150 * decompositionProgress); // より多く
        
        for (let i = 0; i < numMicrobes; i++) {
            const angle = i * goldenAngle * 1.5;
            const radius = 20 + (i / numMicrobes) * 90 * (1 - decompositionProgress * 0.3);
            const microbeNoise = perlin.get(i * 0.4, noiseOffset * 3) * on * 20;
            
            const drift = Math.sin(angle + weight * 3) * 10 * on;
            
            const microbeX = center + (radius + microbeNoise + drift) * Math.cos(angle);
            const microbeY = center + (radius + microbeNoise + drift) * Math.sin(angle);
            
            const microbeSize = 0.3 + seededRandom() * (1 + gp * 1.2) * decompositionProgress;
            
            ctx.fillStyle = `rgba(0, 0, 0, ${0.2 + seededRandom() * 0.3})`;
            ctx.beginPath();
            ctx.arc(microbeX, microbeY, microbeSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.fillStyle = 'black';
    }
    
    // === 菌糸ネットワーク（L-system的な広がり）- より太く、長く、常に表示 ===
    if (decompositionProgress > 0 && gp > 0) { // 常に表示、gp閾値も撤廃
        const numHyphae = Math.floor(15 + gp * 35); // より多く
        
        for (let i = 0; i < numHyphae; i++) {
            const startAngle = (i / numHyphae) * Math.PI * 2;
            const startRadius = 20 + seededRandom() * 25;
            
            let x = center + startRadius * Math.cos(startAngle);
            let y = center + startRadius * Math.sin(startAngle);
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.2 + decompositionProgress * 0.4})`; // より濃く
            ctx.lineWidth = 0.3 + gp * 0.5; // より太く
            ctx.beginPath();
            ctx.moveTo(x, y);
            
            // 菌糸の成長
            let currentAngle = startAngle;
            const segments = Math.floor(8 + gp * 12);
            
            for (let j = 0; j < segments; j++) {
                const segmentLength = 4 + seededRandom() * 8;
                const angleChange = (seededRandom() - 0.5) * 0.8;
                currentAngle += angleChange;
                
                const noise = perlin.get(x * 0.05, y * 0.05) * on * 8;
                x += segmentLength * Math.cos(currentAngle) + noise;
                y += segmentLength * Math.sin(currentAngle) + noise;
                
                ctx.lineTo(x, y);
                
                // 分岐（確率的）
                if (seededRandom() < 0.2 && j < segments - 2) {
                    ctx.stroke();
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                }
            }
            ctx.stroke();
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === 複数の黄金比螺旋（循環のエネルギー）- 常に表示 ===
    if (decompositionProgress > 0) { // 常に表示
        const numSpirals = Math.floor(3 + gp * 6); // より多く
        
        for (let s = 0; s < numSpirals; s++) {
            const spiralOffset = (s / numSpirals) * Math.PI * 2;
            const spiralOpacity = 0.08 + decompositionProgress * (0.1 + gp * 0.15); // ベース透明度追加
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${spiralOpacity})`;
            ctx.lineWidth = 0.4 + gp * 0.8;
            ctx.beginPath();
            
            const spiralSegments = 50;
            for (let i = 0; i <= spiralSegments; i++) {
                const t = i / spiralSegments;
                const angle = spiralOffset + t * Math.PI * 4;
                const r = t * 60 * decompositionProgress / phi;
                
                const px = center + r * Math.cos(angle);
                const py = center + r * Math.sin(angle);
                
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === 中心の新しい種子（Stage 1へ循環）===
    const seedRadius = 8 + gp * 22 + regenerationProgress * 15; // Stage 1と同様の成長
    const seedOpacityBase = 0.6 + decompositionProgress * 0.3 + regenerationProgress * 0.1;
    
    // 外側の円（種子の外殻）
    ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase})`;
    ctx.lineWidth = 1.5 + gp * 2.5;
    ctx.beginPath();
    ctx.arc(center, center, seedRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    // === Phyllotaxis（葉序）パターン - Stage 1の種子と同じ ===
    const phyllotaxisPoints = Math.floor(40 + gp * 80 + regenerationProgress * 50); // 成長で増加
    const phyllotaxisScale = seedRadius * 0.9 / Math.sqrt(phyllotaxisPoints);
    const phylloGoldenAngle = 137.5 * (Math.PI / 180);
    
    const phylloCoords = [];
    
    // 葉序の点を計算
    for (let i = 1; i <= phyllotaxisPoints; i++) {
        const angle = i * phylloGoldenAngle;
        const radius = phyllotaxisScale * Math.sqrt(i);
        
        if (radius < seedRadius * 0.9) {
            const px = center + radius * Math.cos(angle);
            const py = center + radius * Math.sin(angle);
            phylloCoords.push({ x: px, y: py, index: i });
        }
    }
    
    // 葉序の線（成長の軌跡）
    ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase * 0.6})`;
    ctx.lineWidth = 0.25 + gp * 0.35 + regenerationProgress * 0.2;
    ctx.beginPath();
    
    for (let i = 0; i < phylloCoords.length - 1; i++) {
        const current = phylloCoords[i];
        const next = phylloCoords[i + 1];
        
        if (i === 0) ctx.moveTo(current.x, current.y);
        ctx.lineTo(next.x, next.y);
    }
    ctx.stroke();
    
    // 葉序の点（細胞/将来の葉芽）
    ctx.fillStyle = `rgba(0, 0, 0, ${seedOpacityBase})`;
    const baseDotRadius = 0.4 + gp * 0.8 + regenerationProgress * 0.4;
    
    for (let i = 0; i < phylloCoords.length; i++) {
        const point = phylloCoords[i];
        const t = i / phylloCoords.length;
        
        // 中心ほど大きく（古い細胞）、外側ほど小さく（新しい細胞）
        const cellSize = baseDotRadius * (1.4 - t * 0.6);
        
        ctx.beginPath();
        ctx.arc(point.x, point.y, cellSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 成長の力強さが高い場合、外側の点に放射線（生命の躍動）
        if (gp > 0.4 && t > 0.6 && i % 5 === 0) {
            const rayLength = 2 + gp * 4 + regenerationProgress * 3;
            const rayAngle = Math.atan2(point.y - center, point.x - center);
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase * 0.7})`;
            ctx.lineWidth = 0.3 + gp * 0.4;
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(
                point.x + rayLength * Math.cos(rayAngle),
                point.y + rayLength * Math.sin(rayAngle)
            );
            ctx.stroke();
        }
    }
    
    // DNA二重螺旋（遺伝情報）- Stage 1と同じ、中心に配置
    const dnaSeedRadius = seedRadius * 0.2;
    const dnaSeedTurns = 1 + gp * 0.8;
    const dnaSeedSegments = 20;
    
    ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase * 0.8})`;
    ctx.lineWidth = 0.2 + gp * 0.15;
    
    // 第1螺旋
    ctx.beginPath();
    for (let i = 0; i <= dnaSeedSegments; i++) {
        const t = i / dnaSeedSegments;
        const angle = t * dnaSeedTurns * Math.PI * 2;
        const z = t * 2 - 1; // -1 to 1
        
        const x = center + dnaSeedRadius * Math.cos(angle) * (0.3 + z * z * 0.7);
        const y = center + dnaSeedRadius * z;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // 第2螺旋（180度位相ずれ）
    ctx.beginPath();
    for (let i = 0; i <= dnaSeedSegments; i++) {
        const t = i / dnaSeedSegments;
        const angle = t * dnaSeedTurns * Math.PI * 2 + Math.PI;
        const z = t * 2 - 1;
        
        const x = center + dnaSeedRadius * Math.cos(angle) * (0.3 + z * z * 0.7);
        const y = center + dnaSeedRadius * z;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    ctx.strokeStyle = 'black';
    ctx.fillStyle = 'black';
    
    // === 外側への新しい種子の拡散（フィボナッチ配置）===
    if (regenerationProgress > 0 || decompositionProgress > 0.7) {
        const numOuterSeeds = Math.floor(12 + regenerationProgress * 35);
        
        for (let i = 0; i < numOuterSeeds; i++) {
            const angle = i * goldenAngle;
            const radius = seedRadius * 1.8 + (i / numOuterSeeds) * (15 + regenerationProgress * 30);
            
            const outerSeedX = center + radius * Math.cos(angle);
            const outerSeedY = center + radius * Math.sin(angle);
            const outerSeedSize = 0.5 + regenerationProgress * 1.8;
            
            const outerSeedOpacity = Math.max(regenerationProgress * 0.6, (decompositionProgress - 0.7) * 1.8);
            ctx.fillStyle = `rgba(0, 0, 0, ${outerSeedOpacity})`;
            ctx.beginPath();
            ctx.arc(outerSeedX, outerSeedY, outerSeedSize, 0, Math.PI * 2);
            ctx.fill();
            
            // 大きめの種子には回折十字（Stage 1のエコー）
            if (outerSeedSize > 1.2 && i % 4 === 0) {
                const crossSize = outerSeedSize * (1.5 + regenerationProgress);
                ctx.strokeStyle = `rgba(0, 0, 0, ${outerSeedOpacity * 0.6})`;
                ctx.lineWidth = 0.2 + regenerationProgress * 0.3;
                ctx.beginPath();
                ctx.moveTo(outerSeedX - crossSize, outerSeedY);
                ctx.lineTo(outerSeedX + crossSize, outerSeedY);
                ctx.moveTo(outerSeedX, outerSeedY - crossSize);
                ctx.lineTo(outerSeedX, outerSeedY + crossSize);
                ctx.stroke();
            }
        }
    }
    
    ctx.strokeStyle = 'black';
    ctx.fillStyle = 'black';
}
