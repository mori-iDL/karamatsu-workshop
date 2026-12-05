// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 9. 未来 - 循環の宇宙スケール（種子から銀河へ）統合版
export function drawFuture(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(9);
    
    // === キャンバスのクリッピング範囲を設定 ===
    // キャンバスサイズ280x280、中心140なので、安全範囲は中心から±115
    const canvasSize = 280;
    const maxRadius = 115; // 中心からの最大距離
    
    // === 時間による物語の変化 ===
    // weight < 1: Stage 8の種子から広がり始める（過去）
    // weight = 1: 銀河として完全展開（現在）
    // weight > 1: 新しい銀河の誕生（未来）
    const expansionProgress = Math.min(1, weight); // 0〜1
    const newBirthProgress = weight > 1 ? (weight - 1) * 1.5 : 0; // 0〜1
    
    // パラメータを劇的に変化させる
    const gpDynamic = Math.pow(gp, 2); // 指数関数的変化
    const scale = 0.3 + gpDynamic * 1.5; // 0.3倍〜1.8倍
    
    const goldenAngle = 137.5 * (Math.PI / 180);
    const phi = (1 + Math.sqrt(5)) / 2;
    
    // 銀河の腕の数（フィボナッチ数列：1,2,3,5,8）
    const fibSequence = [1, 2, 3, 5, 8];
    const galaxyArms = fibSequence[Math.min(4, Math.floor(gpDynamic * 5))];
    
    // === Stage 8の種子からのエコー（中心） ===
    if (expansionProgress < 0.5) {
        // 種子のphyllotaxisパターンが残る
        const seedEchoPoints = Math.floor(20 + gp * 40 * (1 - expansionProgress * 2));
        
        for (let i = 0; i < seedEchoPoints; i++) {
            const angle = i * goldenAngle;
            const radius = Math.sqrt(i) * 3 * (1 - expansionProgress * 2);
            
            const x = center + radius * Math.cos(angle);
            const y = center + radius * Math.sin(angle);
            
            ctx.fillStyle = `rgba(0, 0, 0, ${(1 - expansionProgress * 2) * 0.6})`;
            ctx.beginPath();
            ctx.arc(x, y, 0.5 + gp * 0.8, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.fillStyle = 'black';
    }
    
    // === 銀河の腕（対数螺旋・黄金比） ===
    for (let arm = 0; arm < galaxyArms; arm++) {
        const armAngleOffset = (arm / galaxyArms) * Math.PI * 2;
        const spiralTightness = 0.18 + gpDynamic * 0.5; // 黄金比に近づける
        const points = Math.floor(60 + gpDynamic * 280 * expansionProgress);
        
        // 時間で腕が伸びる
        ctx.strokeStyle = `rgba(0, 0, 0, ${0.6 + expansionProgress * 0.4})`;
        ctx.lineWidth = 0.4 + gpDynamic * 2.8;
        ctx.beginPath();
        
        for (let i = 0; i <= points; i++) {
            const t = i / points;
            const angle = armAngleOffset + t * Math.PI * (5 + gpDynamic * 5);
            const radius = t * (50 + gpDynamic * 50) * expansionProgress; // 70→50に削減
            
            // 対数螺旋（黄金比）- 半径を制限
            let r = radius * Math.exp(spiralTightness * (angle - armAngleOffset) / phi);
            r = Math.min(r, maxRadius * 0.95); // 最大半径を制限
            
            const noise = perlin.get(
                Math.cos(angle) * arm * 0.3 + noiseOffset,
                Math.sin(angle) * arm * 0.3
            ) * on * (8 + gpDynamic * 10); // ノイズも削減
            
            const finalR = Math.min(r + noise, maxRadius); // 最終半径を制限
            const x = center + finalR * Math.cos(angle);
            const y = center + finalR * Math.sin(angle);
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    ctx.strokeStyle = 'black';
    
    // === 星雲（可能性の雲）===
    if (expansionProgress > 0.3) {
        const numNebulae = Math.floor(2 + gpDynamic * 6);
        
        for (let n = 0; n < numNebulae; n++) {
            const nebulaAngle = (n / numNebulae) * Math.PI * 2 + goldenAngle * n;
            const nebulaDist = Math.min(40 + seededRandom() * 50 * expansionProgress, maxRadius * 0.7); // 制限
            const nebulaX = center + nebulaDist * Math.cos(nebulaAngle);
            const nebulaY = center + nebulaDist * Math.sin(nebulaAngle);
            
            // 星雲の雲状構造
            const cloudPoints = Math.floor(30 + gpDynamic * 80);
            const nebulaSize = Math.min(15 + gpDynamic * 25, 30); // サイズ制限
            
            for (let p = 0; p < cloudPoints; p++) {
                const cloudAngle = (p / cloudPoints) * Math.PI * 2;
                const cloudR = nebulaSize * Math.sqrt(seededRandom()) * (0.8 + on * 0.4);
                const cloudNoise = perlin.get(
                    nebulaX * 0.01 + cloudR * 0.1,
                    nebulaY * 0.01 + p * 0.05 + noiseOffset
                ) * 8;
                
                const px = nebulaX + (cloudR + cloudNoise) * Math.cos(cloudAngle);
                const py = nebulaY + (cloudR + cloudNoise) * Math.sin(cloudAngle);
                
                const dotSize = 0.3 + seededRandom() * (0.5 + gpDynamic * 1.2);
                ctx.fillStyle = `rgba(0, 0, 0, ${0.15 + seededRandom() * 0.25})`;
                ctx.beginPath();
                ctx.arc(px, py, dotSize, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        ctx.fillStyle = 'black';
    }
    
    // === 星々（新しい種子）- フィボナッチ配置 ===
    const starDensity = Math.floor(60 + gpDynamic * 550 * expansionProgress); // 大幅に増加
    
    for (let i = 0; i < starDensity; i++) {
        // フィボナッチ配置と腕に沿った配置の混合
        const useFibonacci = seededRandom() < 0.35; // 35%はフィボナッチ
        
        let x, y;
        
        if (useFibonacci) {
            // フィボナッチ配置（中心から放射）- 半径を制限
            const angle = i * goldenAngle;
            let radius = Math.sqrt(i) * (6 + gpDynamic * 8) * expansionProgress; // 削減
            radius = Math.min(radius, maxRadius * 0.9); // 制限
            const scatter = (seededRandom() - 0.5) * 10 * on; // 削減
            
            const finalR = Math.min(radius + scatter, maxRadius);
            x = center + finalR * Math.cos(angle);
            y = center + finalR * Math.sin(angle);
        } else {
            // 銀河の腕に沿った配置 - 半径を制限
            const armIndex = i % galaxyArms;
            const t = (i / starDensity);
            const angle = (armIndex / galaxyArms) * Math.PI * 2 + t * Math.PI * (5 + gpDynamic * 5);
            const spiralTightness = 0.18 + gpDynamic * 0.5;
            const radius = t * (50 + gpDynamic * 50) * expansionProgress; // 削減
            let r = radius * Math.exp(spiralTightness * angle / phi);
            r = Math.min(r, maxRadius * 0.9); // 制限
            
            const scatter = (seededRandom() - 0.5) * (15 + on * 20); // 削減
            const scatterAngle = seededRandom() * Math.PI * 2;
            
            const finalR = Math.min(r + scatter, maxRadius);
            x = center + finalR * Math.cos(angle + scatterAngle);
            y = center + finalR * Math.sin(angle + scatterAngle);
        }
        
        // 星のサイズ（新しい種子）
        const starSize = 0.4 + seededRandom() * (0.6 + gpDynamic * 2.5);
        
        ctx.fillStyle = `rgba(0, 0, 0, ${0.5 + seededRandom() * 0.5})`;
        ctx.beginPath();
        ctx.arc(x, y, starSize, 0, Math.PI * 2);
        ctx.fill();
        
        // 明るい星（回折十字・Stage 1のエコー）
        if (starSize > 1.3 && seededRandom() > (1 - gpDynamic * 0.6)) {
            const crossSize = starSize * (2 + gpDynamic * 1.5);
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.4 + gpDynamic * 0.4})`;
            ctx.lineWidth = 0.25 + gpDynamic * 0.6;
            ctx.beginPath();
            ctx.moveTo(x - crossSize, y);
            ctx.lineTo(x + crossSize, y);
            ctx.moveTo(x, y - crossSize);
            ctx.lineTo(x, y + crossSize);
            ctx.stroke();
        }
    }
    
    ctx.fillStyle = 'black';
    ctx.strokeStyle = 'black';
    
    // === 中心（大地と年輪の記憶）===
    const coreRadius = 5 + gpDynamic * 20;
    
    // 年輪のような同心円（100年、1000年、億年のスケール）
    const coreRings = Math.floor(5 + gpDynamic * 12);
    for (let i = 0; i < coreRings; i++) {
        const t = i / coreRings;
        const r = coreRadius * (1 - t * 0.7);
        
        // 早材/晩材の表現（Stage 4のエコー）
        const isLatewood = i % 2 === 1;
        ctx.strokeStyle = `rgba(0, 0, 0, ${0.5 + t * 0.3 + (isLatewood ? 0.2 : 0)})`;
        ctx.lineWidth = isLatewood ? 0.6 + gpDynamic * 1.2 : 0.3 + gpDynamic * 0.6;
        
        ctx.beginPath();
        
        // 有機的な揺らぎ
        const segments = 48;
        for (let j = 0; j <= segments; j++) {
            const angle = (j / segments) * Math.PI * 2;
            const noise = perlin.get(
                Math.cos(angle) * i * 0.2 + noiseOffset,
                Math.sin(angle) * i * 0.2
            ) * on * (1 + gpDynamic * 2);
            
            const finalR = r + noise;
            const px = center + finalR * Math.cos(angle);
            const py = center + finalR * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // 中心核（種子・大地・ブラックホール）
    ctx.fillStyle = `rgba(0, 0, 0, ${0.7 + gpDynamic * 0.3})`;
    ctx.beginPath();
    ctx.arc(center, center, 2 + gpDynamic * 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'black';
    ctx.fillStyle = 'black';
    
    // === エネルギー放射（光・養分・生命力） ===
    const rays = Math.floor(8 + gpDynamic * 24);
    const rayLength = coreRadius * (1.5 + gpDynamic * 2);
    
    for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2;
        
        ctx.strokeStyle = `rgba(0, 0, 0, ${0.4 + gpDynamic * 0.4})`;
        ctx.lineWidth = 0.3 + gpDynamic * 1;
        ctx.beginPath();
        
        // 波打つ放射線
        const segments = 8;
        for (let j = 0; j <= segments; j++) {
            const t = j / segments;
            const currentR = coreRadius + (rayLength - coreRadius) * t;
            const wave = Math.sin(t * Math.PI * 3) * on * (2 + gpDynamic * 3);
            const finalR = currentR + wave;
            
            const px = center + finalR * Math.cos(angle);
            const py = center + finalR * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.stroke();
    }
    
    ctx.strokeStyle = 'black';
    
    // === 新しい銀河の誕生（未来への予感）===
    if (newBirthProgress > 0.1) {
        // 外縁部に新しい種子（銀河）が芽吹く
        const newGalaxies = Math.floor(3 + newBirthProgress * 8);
        
        for (let i = 0; i < newGalaxies; i++) {
            const angle = i * goldenAngle * 2;
            const distance = Math.min(80 + newBirthProgress * 15, maxRadius * 0.85); // 制限
            const gx = center + distance * Math.cos(angle);
            const gy = center + distance * Math.sin(angle);
            
            // 小さな螺旋（新しい循環の始まり）
            const miniSpiral = Math.floor(2 + newBirthProgress * 3);
            for (let j = 0; j < miniSpiral; j++) {
                const spiralAngle = (j / miniSpiral) * Math.PI * 2;
                const spiralR = (3 + newBirthProgress * 8) * (1 + j * 0.3);
                
                ctx.strokeStyle = `rgba(0, 0, 0, ${newBirthProgress * 0.5})`;
                ctx.lineWidth = 0.3 + newBirthProgress * 0.5;
                ctx.beginPath();
                
                const spiralSegments = 15;
                for (let k = 0; k <= spiralSegments; k++) {
                    const t = k / spiralSegments;
                    const a = spiralAngle + t * Math.PI * 2;
                    const r = spiralR * t;
                    
                    const px = gx + r * Math.cos(a);
                    const py = gy + r * Math.sin(a);
                    
                    if (k === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();
            }
            
            // 中心点
            ctx.fillStyle = `rgba(0, 0, 0, ${newBirthProgress * 0.7})`;
            ctx.beginPath();
            ctx.arc(gx, gy, 0.8 + newBirthProgress * 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // === 生命のつながり（光のネットワーク）===
    if (expansionProgress > 0.5 && gp > 0.3) {
        const numConnections = Math.floor(8 + gpDynamic * 35);
        
        for (let i = 0; i < numConnections; i++) {
            const angle1 = i * goldenAngle * 1.5;
            const angle2 = (i + 3) * goldenAngle * 1.5;
            const dist1 = Math.min(30 + (i / numConnections) * 70 * expansionProgress, maxRadius * 0.8); // 制限
            const dist2 = Math.min(30 + ((i + 3) / numConnections) * 70 * expansionProgress, maxRadius * 0.8); // 制限
            
            const x1 = center + dist1 * Math.cos(angle1);
            const y1 = center + dist1 * Math.sin(angle1);
            const x2 = center + dist2 * Math.cos(angle2);
            const y2 = center + dist2 * Math.sin(angle2);
            
            const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
            if (distance < 80) {
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.08 + seededRandom() * 0.12})`;
                ctx.lineWidth = 0.2 + gpDynamic * 0.5;
                
                ctx.beginPath();
                // ベジェ曲線で有機的に
                const midX = (x1 + x2) / 2 + perlin.get(i * 0.2, noiseOffset) * 15 * on;
                const midY = (y1 + y2) / 2 + perlin.get(i * 0.2 + 100, noiseOffset) * 15 * on;
                ctx.moveTo(x1, y1);
                ctx.quadraticCurveTo(midX, midY, x2, y2);
                ctx.stroke();
            }
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === 新しい生命の芽吹き（小さな若木のシルエット）===
    if (expansionProgress > 0.6 && gp > 0.5) {
        const numSaplings = Math.floor(3 + gpDynamic * 12);
        
        for (let s = 0; s < numSaplings; s++) {
            const saplingAngle = s * goldenAngle * 2;
            const saplingDist = Math.min(50 + (s / numSaplings) * 55 * expansionProgress, maxRadius * 0.8); // 制限
            const sx = center + saplingDist * Math.cos(saplingAngle);
            const sy = center + saplingDist * Math.sin(saplingAngle);
            
            const saplingHeight = 5 + gpDynamic * 12;
            const saplingWidth = 2 + gpDynamic * 5;
            
            // 幹
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.3 + gpDynamic * 0.4})`;
            ctx.lineWidth = 0.4 + gpDynamic * 0.8;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(sx, sy - saplingHeight);
            ctx.stroke();
            
            // 枝（3-5本の輪生）
            const numBranches = Math.floor(2 + gpDynamic * 3);
            for (let b = 1; b <= numBranches; b++) {
                const branchY = sy - (saplingHeight * b) / (numBranches + 1);
                const branchAngle = (b / numBranches) * Math.PI * 2;
                const branchLength = saplingWidth * (1 - b / (numBranches + 2));
                
                ctx.lineWidth = 0.25 + gpDynamic * 0.4;
                ctx.beginPath();
                ctx.moveTo(sx, branchY);
                ctx.lineTo(sx + branchLength * Math.cos(branchAngle), branchY + branchLength * Math.sin(branchAngle) * 0.5);
                ctx.stroke();
            }
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === 光の波（エネルギーの循環）===
    if (expansionProgress > 0.4) {
        const numWaves = Math.floor(4 + gpDynamic * 10);
        
        for (let w = 0; w < numWaves; w++) {
            const waveAngle = (w / numWaves) * Math.PI * 2;
            const waveRadius = Math.min(35 + w * (6 + gpDynamic * 8) * expansionProgress, maxRadius * 0.85); // 制限
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.08 + seededRandom() * 0.12})`;
            ctx.lineWidth = 0.2 + gpDynamic * 0.4;
            ctx.beginPath();
            
            const waveSegments = 48;
            for (let seg = 0; seg <= waveSegments; seg++) {
                const segAngle = (seg / waveSegments) * Math.PI * 2;
                const waveNoise = perlin.get(
                    Math.cos(segAngle) * w * 0.2 + noiseOffset,
                    Math.sin(segAngle) * w * 0.2
                ) * on * (5 + gpDynamic * 10);
                
                const r = waveRadius + waveNoise;
                const px = center + r * Math.cos(segAngle);
                const py = center + r * Math.sin(segAngle);
                
                if (seg === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // フラクタル: ミニ渦（gpが高いほど多い）- 既存要素は残す
    const miniVortexes = Math.floor(gpDynamic * 8); // 少し増加
    
    for (let v = 0; v < miniVortexes; v++) {
        const vortexAngle = (v / Math.max(1, miniVortexes)) * Math.PI * 2;
        const vortexDist = Math.min((35 + seededRandom() * 25), maxRadius * 0.6); // 制限
        const vx = center + vortexDist * Math.cos(vortexAngle);
        const vy = center + vortexDist * Math.sin(vortexAngle);
        
        const miniSpiral = Math.floor(15 + gpDynamic * 25); // 渦の巻き数も変化
        ctx.lineWidth = 0.3 + gpDynamic * 0.6;
        ctx.beginPath();
        
        for (let i = 0; i <= miniSpiral; i++) {
            const t = i / miniSpiral;
            const a = t * Math.PI * (3 + gpDynamic * 3); // 回転数も変化
            const r = t * (8 + gpDynamic * 12);
            
            const x = vx + r * Math.cos(a + vortexAngle);
            const y = vy + r * Math.sin(a + vortexAngle);
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
        
        // ミニ渦の中心
        ctx.beginPath();
        ctx.arc(vx, vy, 1 + gpDynamic * 2, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // === 多層的な螺旋（様々なスケールの可能性）===
    if (expansionProgress > 0.5 && gp > 0.4) {
        const numMultiSpirals = Math.floor(2 + gpDynamic * 4);
        
        for (let ms = 0; ms < numMultiSpirals; ms++) {
            const spiralBaseAngle = (ms / numMultiSpirals) * Math.PI * 2;
            const spiralPoints = Math.floor(15 + gpDynamic * 40);
            const spiralTightness = 0.15 + ms * 0.08;
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.12 + gpDynamic * 0.18})`;
            ctx.lineWidth = 0.25 + gpDynamic * 0.6;
            ctx.beginPath();
            
            for (let sp = 0; sp <= spiralPoints; sp++) {
                const t = sp / spiralPoints;
                const angle = spiralBaseAngle + t * Math.PI * (4 + gpDynamic * 3);
                const radius = t * (40 + gpDynamic * 35) * expansionProgress; // 削減
                let r = radius * Math.exp(spiralTightness * angle);
                r = Math.min(r, maxRadius * 0.9); // 制限
                
                const spiralNoise = perlin.get(
                    Math.cos(angle) * ms * 0.3 + noiseOffset * 1.5,
                    Math.sin(angle) * ms * 0.3
                ) * on * 20; // 削減
                
                const finalR = Math.min(r + spiralNoise, maxRadius);
                const px = center + finalR * Math.cos(angle);
                const py = center + finalR * Math.sin(angle);
                
                if (sp === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // 星間の繋がり（onが高いと見える）- 強化版
    if (on > 0.2) { // 閾値を下げて表示しやすく
        const connections = Math.floor(on * gpDynamic * 65); // 0〜65に増加
        ctx.lineWidth = 0.15 + on * 0.4;
        
        for (let i = 0; i < connections; i++) {
            const angle1 = seededRandom() * Math.PI * 2;
            const angle2 = seededRandom() * Math.PI * 2;
            const dist1 = Math.min(20 + seededRandom() * (80 * expansionProgress), maxRadius * 0.85); // 制限
            const dist2 = Math.min(20 + seededRandom() * (80 * expansionProgress), maxRadius * 0.85); // 制限
            
            const x1 = center + dist1 * Math.cos(angle1);
            const y1 = center + dist1 * Math.sin(angle1);
            const x2 = center + dist2 * Math.cos(angle2);
            const y2 = center + dist2 * Math.sin(angle2);
            
            // 近い星同士だけ繋ぐ
            const distance = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
            if (distance < 70) { // 距離を延長
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.08 + on * 0.15})`;
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.stroke();
            }
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // リセット
    ctx.strokeStyle = 'black';
    ctx.fillStyle = 'black';
}
