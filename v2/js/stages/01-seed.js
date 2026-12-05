// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 1. 種 - 結晶化する時間（統合版）
export function drawSeed(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(1);
    
    // === 背景: 盛岡の冬の夜空 ===
    
    // 星座（フィボナッチ格子配置）
    const goldenAngle = (3 - Math.sqrt(5)) * Math.PI;
    const stars = Math.floor(20 + gp * 40);
    
    for (let i = 0; i < stars; i++) {
        const angle = i * goldenAngle;
        const radius = Math.sqrt(i) * (8 + gp * 5);
        
        // onで星の位置に揺らぎを追加
        const noiseX = perlin.get(i * 0.5, noiseOffset) * on * 6;
        const noiseY = perlin.get(i * 0.5 + 100, noiseOffset) * on * 6;
        const sx = center + radius * Math.cos(angle) + noiseX;
        const sy = center + radius * Math.sin(angle) + noiseY;
        
        if (sx < 20 || sx > 280 || sy < 20 || sy > 280) continue;
        
        const size = 0.3 + seededRandom() * (1.2 + on * 1.5); // onで星のサイズ変化
        ctx.beginPath();
        ctx.arc(sx, sy, size, 0, Math.PI * 2);
        ctx.fill();
        
        // 明るい星には十字光
        if (size > 1 && seededRandom() > 0.7) {
            const crossSize = size * 3;
            ctx.lineWidth = 0.2;
            ctx.beginPath();
            ctx.moveTo(sx - crossSize, sy);
            ctx.lineTo(sx + crossSize, sy);
            ctx.moveTo(sx, sy - crossSize);
            ctx.lineTo(sx, sy + crossSize);
            ctx.stroke();
        }
    }
    
    // === コッホ雪片（フラクタル雪の結晶） ===
    
    function drawKochSegment(x1, y1, x2, y2, depth, maxDepth) {
        if (depth > maxDepth) {
            ctx.lineTo(x2, y2);
            return;
        }
        
        const dx = x2 - x1;
        const dy = y2 - y1;
        
        // 線分を3等分
        const p1x = x1 + dx / 3;
        const p1y = y1 + dy / 3;
        const p2x = x1 + 2 * dx / 3;
        const p2y = y1 + 2 * dy / 3;
        
        // 正三角形の頂点
        const angle = Math.atan2(dy, dx) - Math.PI / 3;
        const length = Math.sqrt(dx * dx + dy * dy) / 3;
        const px = p1x + length * Math.cos(angle);
        const py = p1y + length * Math.sin(angle);
        
        // 再帰的に描画
        drawKochSegment(x1, y1, p1x, p1y, depth + 1, maxDepth);
        drawKochSegment(p1x, p1y, px, py, depth + 1, maxDepth);
        drawKochSegment(px, py, p2x, p2y, depth + 1, maxDepth);
        drawKochSegment(p2x, p2y, x2, y2, depth + 1, maxDepth);
    }
    
    function drawKochSnowflake(cx, cy, size, depth) {
        ctx.beginPath();
        
        for (let i = 0; i < 6; i++) {
            const angle1 = (i / 6) * Math.PI * 2;
            const angle2 = ((i + 1) / 6) * Math.PI * 2;
            
            const x1 = cx + size * Math.cos(angle1);
            const y1 = cy + size * Math.sin(angle1);
            const x2 = cx + size * Math.cos(angle2);
            const y2 = cy + size * Math.sin(angle2);
            
            if (i === 0) ctx.moveTo(x1, y1);
            drawKochSegment(x1, y1, x2, y2, 0, depth);
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // 大きなコッホ雪片（遠景）
    const largeSnowflakes = Math.floor(3 + gp * 6 + on * 4); // onで数も変化
    
    for (let i = 0; i < largeSnowflakes; i++) {
        const x = 60 + seededRandom() * 180 + perlin.get(i * 0.3, noiseOffset) * on * 30;
        const y = 40 + i * 50 + perlin.get(i * 0.3 + 50, noiseOffset) * on * 20;
        const size = 8 + seededRandom() * (10 * gp) + on * 8; // onでサイズ変化
        const depth = Math.floor(1 + gp * 2 + on); // onで複雑さも変化
        
        ctx.lineWidth = 0.3 + seededRandom() * 0.4 + on * 0.3; // onで線の太さも変化
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(seededRandom() * Math.PI / 3);
        drawKochSnowflake(0, 0, size, depth);
        ctx.restore();
    }
    
    // 小さな雪の結晶（近景）
    const smallSnowflakes = Math.floor(25 + gp * 60 * weight);
    
    for (let i = 0; i < smallSnowflakes; i++) {
        const x = 30 + seededRandom() * 240;
        const y = 30 + (i / smallSnowflakes) * 240;
        const size = 1.5 + seededRandom() * (2 + gp * 3);
        const rotation = seededRandom() * Math.PI / 3;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        
        const arms = 6;
        ctx.lineWidth = 0.2 + seededRandom() * 0.3;
        
        for (let j = 0; j < arms; j++) {
            const angle = (j / arms) * Math.PI * 2;
            
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(size * Math.cos(angle), size * Math.sin(angle));
            ctx.stroke();
            
            if (size > 2.5) {
                const branchLength = size * 0.35;
                const branchAngle1 = angle - Math.PI / 6;
                const branchAngle2 = angle + Math.PI / 6;
                const branchStart = size * 0.65;
                
                const bx = branchStart * Math.cos(angle);
                const by = branchStart * Math.sin(angle);
                
                ctx.beginPath();
                ctx.moveTo(bx, by);
                ctx.lineTo(bx + branchLength * Math.cos(branchAngle1), by + branchLength * Math.sin(branchAngle1));
                ctx.moveTo(bx, by);
                ctx.lineTo(bx + branchLength * Math.cos(branchAngle2), by + branchLength * Math.sin(branchAngle2));
                ctx.stroke();
            }
        }
        
        ctx.restore();
    }
    
    // === ボロノイ図（積雪の氷結晶構造） ===
    
    const voronoiSeeds = Math.floor(8 + gp * 15);
    const voronoiPoints = [];
    
    for (let i = 0; i < voronoiSeeds; i++) {
        voronoiPoints.push({
            x: 50 + seededRandom() * 200,
            y: 100 + seededRandom() * 120
        });
    }
    
    // 簡易ボロノイ（グリッドサンプリング）
    const gridSize = 4;
    ctx.lineWidth = 0.2;
    
    for (let x = 40; x < 260; x += gridSize) {
        for (let y = 100; y < 230; y += gridSize) {
            // 最も近い核を見つける
            let minDist = Infinity;
            let nearestIndex = 0;
            
            for (let i = 0; i < voronoiPoints.length; i++) {
                const dx = x - voronoiPoints[i].x;
                const dy = y - voronoiPoints[i].y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < minDist) {
                    minDist = dist;
                    nearestIndex = i;
                }
            }
            
            // 境界線を描画（隣接するグリッドが異なる核に属する場合）
            const checkX = x + gridSize;
            const checkY = y + gridSize;
            
            if (checkX < 260) {
                let minDist2 = Infinity;
                let nearestIndex2 = 0;
                
                for (let i = 0; i < voronoiPoints.length; i++) {
                    const dx = checkX - voronoiPoints[i].x;
                    const dy = y - voronoiPoints[i].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < minDist2) {
                        minDist2 = dist;
                        nearestIndex2 = i;
                    }
                }
                
                if (nearestIndex !== nearestIndex2) {
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(checkX, y);
                    ctx.stroke();
                }
            }
            
            if (checkY < 230) {
                let minDist2 = Infinity;
                let nearestIndex2 = 0;
                
                for (let i = 0; i < voronoiPoints.length; i++) {
                    const dx = x - voronoiPoints[i].x;
                    const dy = checkY - voronoiPoints[i].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < minDist2) {
                        minDist2 = dist;
                        nearestIndex2 = i;
                    }
                }
                
                if (nearestIndex !== nearestIndex2) {
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    ctx.lineTo(x, checkY);
                    ctx.stroke();
                }
            }
        }
    }
    
    // === 土の層（種を包む環境） ===
    
    // 薄く控えめな土の層（3-5層のみ）
    const soilRings = Math.floor(3 + gp * 2);
    
    for (let ring = 0; ring < soilRings; ring++) {
        const baseRadius = 80 + ring * 15;
        
        ctx.lineWidth = 0.2;
        ctx.beginPath();
        
        const segments = 40;
        for (let i = 0; i <= segments; i++) {
            const angle = (i / segments) * Math.PI * 2;
            const noise = perlin.get(
                Math.cos(angle) * ring * 0.4 + noiseOffset,
                Math.sin(angle) * ring * 0.4
            ) * on * 8;
            
            const r = baseRadius + noise;
            const x = center + r * Math.cos(angle);
            const y = center + r * Math.sin(angle);
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // === 種の内部世界 ===
    
    // 種のサイズ（成長パラメータに大きく依存）
    const seedRadius = 15 + gp * 70; // 15〜85mm（大幅に増加）
    
    // 葉序パターン（将来の成長の設計図）- pattern_06_phyllotaxis_BC
    const phyllotaxisPoints = Math.floor(80 + gp * 150); // 80〜230点
    const phyllotaxisScale = seedRadius * 0.95 / Math.sqrt(phyllotaxisPoints);
    const phylloGoldenAngle = 137.5 * (Math.PI / 180);
    
    const phylloCoords = [];
    
    // 葉序の点を計算
    for (let i = 1; i <= phyllotaxisPoints; i++) {
        const angle = i * phylloGoldenAngle;
        const radius = phyllotaxisScale * Math.sqrt(i);
        
        // 種の半径内に収める（ほぼ全体を使う）
        if (radius < seedRadius * 0.95) {
            const px = center + radius * Math.cos(angle);
            const py = center + radius * Math.sin(angle);
            phylloCoords.push({ x: px, y: py, index: i });
        }
    }
    
    // 葉序の線（成長の軌跡）- pattern_06と同じスタイル
    ctx.lineWidth = 0.3 + gp * 0.4; // 成長に応じて太く
    ctx.beginPath();
    
    for (let i = 0; i < phylloCoords.length - 1; i++) {
        const current = phylloCoords[i];
        const next = phylloCoords[i + 1];
        
        if (i === 0) ctx.moveTo(current.x, current.y);
        ctx.lineTo(next.x, next.y);
    }
    ctx.stroke();
    
    // 葉序の点（細胞/将来の葉芽）- pattern_06と同じスタイル
    const baseDotRadius = 0.5 + gp * 1.0; // 成長に応じて大きく
    
    for (let i = 0; i < phylloCoords.length; i++) {
        const point = phylloCoords[i];
        const t = i / phylloCoords.length;
        
        // 中心ほど大きく（古い細胞）、外側ほど小さく（新しい細胞）
        const cellSize = baseDotRadius * (1.5 - t * 0.7);
        
        ctx.beginPath();
        ctx.arc(point.x, point.y, cellSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 成長の力強さが高い場合、外側の点に放射線（生命の躍動）
        if (gp > 0.5 && t > 0.65 && i % 4 === 0) {
            const rayLength = 3 + gp * 6;
            const rayAngle = Math.atan2(point.y - center, point.x - center);
            
            ctx.lineWidth = 0.4 + gp * 0.5;
            ctx.beginPath();
            ctx.moveTo(point.x, point.y);
            ctx.lineTo(
                point.x + rayLength * Math.cos(rayAngle),
                point.y + rayLength * Math.sin(rayAngle)
            );
            ctx.stroke();
        }
    }
    
    // DNA二重螺旋（遺伝情報）- 葉序の最奥に控えめに配置
    const dnaRadius = seedRadius * 0.25; // より小さく
    const dnaTurns = 1.2 + gp * 1.0;
    const dnaSegments = 25;
    
    ctx.lineWidth = 0.25;
    
    // 第1螺旋
    ctx.beginPath();
    for (let i = 0; i <= dnaSegments; i++) {
        const t = i / dnaSegments;
        const angle = t * dnaTurns * Math.PI * 2;
        const z = t * 2 - 1; // -1 to 1
        
        // 3D螺旋を2D投影（縮小）
        const x = center + dnaRadius * Math.cos(angle) * (0.3 + z * z * 0.7);
        const y = center + dnaRadius * z;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // 第2螺旋（180度位相ずれ）
    ctx.beginPath();
    for (let i = 0; i <= dnaSegments; i++) {
        const t = i / dnaSegments;
        const angle = t * dnaTurns * Math.PI * 2 + Math.PI;
        const z = t * 2 - 1;
        
        const x = center + dnaRadius * Math.cos(angle) * (0.3 + z * z * 0.7);
        const y = center + dnaRadius * z;
        
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    // 塩基対の橋（控えめに）
    const basePairs = Math.floor(4 + gp * 6);
    ctx.lineWidth = 0.15;
    
    for (let i = 0; i < basePairs; i++) {
        const t = i / basePairs;
        const angle1 = t * dnaTurns * Math.PI * 2;
        const angle2 = angle1 + Math.PI;
        const z = t * 2 - 1;
        
        const scale = 0.3 + z * z * 0.7;
        
        const x1 = center + dnaRadius * Math.cos(angle1) * scale;
        const y1 = center + dnaRadius * z;
        const x2 = center + dnaRadius * Math.cos(angle2) * scale;
        const y2 = center + dnaRadius * z;
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    
    // 種の外殻（細く、繊細に）
    ctx.lineWidth = 1.0 + gp * 0.5;
    ctx.beginPath();
    ctx.arc(center, center, seedRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    // 種の核（生命の中心）
    const coreRadius = Math.max(2, seedRadius * 0.15);
    ctx.beginPath();
    ctx.arc(center, center, coreRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // 量子的揺らぎ（生きている証）- スケールに合わせて調整
    const quantumFluctuations = Math.floor(15 + gp * 30);
    
    for (let i = 0; i < quantumFluctuations; i++) {
        const angle = (i / quantumFluctuations) * Math.PI * 2 + noiseOffset;
        const r = seedRadius + (3 + gp * 5) + Math.sin(angle * 3 + noiseOffset * 2) * 6 * on;
        const length = (4 + gp * 8) + seededRandom() * (8 * on);
        
        const x1 = center + r * Math.cos(angle);
        const y1 = center + r * Math.sin(angle);
        
        // 外向きと内向きの両方
        const direction = (i % 2 === 0 ? 1 : -1);
        const fluctAngle = angle + (seededRandom() - 0.5) * Math.PI / 4;
        
        const x2 = x1 + length * Math.cos(fluctAngle) * direction;
        const y2 = y1 + length * Math.sin(fluctAngle) * direction;
        
        ctx.lineWidth = 0.3 + seededRandom() * (0.5 + gp * 0.3);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    
    // === 生命のオーラ（種の生命エネルギー場） ===
    
    // 年輪に見えないよう、不規則で有機的なエネルギー場
    const auraLayers = Math.floor(3 + gp * 6);
    
    for (let i = 0; i < auraLayers; i++) {
        const t = i / auraLayers;
        const energy = 1 - t; // 中心ほど強い
        const baseRadius = seedRadius * (1.1 + t * 0.5) * weight;
        
        ctx.lineWidth = 0.15 + energy * 0.4;
        
        // 不規則なパルス（複数の小さな弧）
        const pulseCount = Math.floor(6 + gp * 8);
        
        for (let p = 0; p < pulseCount; p++) {
            const startAngle = (p / pulseCount) * Math.PI * 2;
            const arcLength = (Math.PI / (pulseCount * 0.8)) * (0.6 + seededRandom() * 0.4);
            
            ctx.beginPath();
            
            const segments = 8;
            for (let j = 0; j <= segments; j++) {
                const angle = startAngle + (j / segments) * arcLength;
                
                // 有機的な揺らぎ（onが低いと整った円、高いと有機的に）
                const wave = Math.sin(angle * 3 + i * 0.8) * 1.5 * on * on * energy;
                const noise = perlin.get(
                    Math.cos(angle) * i * 0.3,
                    Math.sin(angle) * i * 0.3 + noiseOffset
                ) * on * on * 6;
                
                const r = baseRadius + wave + noise;
                const x = center + r * Math.cos(angle);
                const y = center + r * Math.sin(angle);
                
                if (j === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }
}
