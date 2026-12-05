// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 2. 芽 - 量子的跳躍（暗闇から光へ）
export function drawSprout(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(2);
    
    const groundLevel = center + 50; // 地面を少し下げる
    const goldenAngle = (3 - Math.sqrt(5)) * Math.PI; // 137.5° 黄金角
    
    // === 地下ゾーン: 暗闇の世界 ===
    
    // 土の地層（時間の堆積）
    const soilLayers = Math.floor(8 + gp * 15);
    
    for (let i = 0; i < soilLayers; i++) {
        const y = groundLevel + 10 + (i / soilLayers) * 80;
        
        ctx.lineWidth = 0.3 + (i % 3 === 0 ? 0.4 : 0);
        ctx.beginPath();
        
        for (let x = 30; x <= 270; x += 3) {
            // onが低いと整った線、高いと有機的に（係数を抑えめに）
            const noise = perlin.get(x * 0.04, i * 0.3 + noiseOffset) * on * on * 4;
            const finalY = y + noise;
            
            if (x === 30) ctx.moveTo(x, finalY);
            else ctx.lineTo(x, finalY);
        }
        ctx.stroke();
    }
    
    // 地下の水脈（北上川の伏流水）
    const waterVeins = Math.floor(2 + gp * 4);
    
    for (let v = 0; v < waterVeins; v++) {
        const startY = groundLevel + 30 + v * 25;
        
        ctx.lineWidth = 0.4 + v * 0.2;
        ctx.beginPath();
        
        const startX = 40;
        const endX = 260;
        const cp1x = 100;
        const cp1y = startY + (seededRandom() - 0.5) * 30 * on;
        const cp2x = 200;
        const cp2y = startY + (seededRandom() - 0.5) * 30 * on;
        
        ctx.moveTo(startX, startY);
        ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, startY + (seededRandom() - 0.5) * 20);
        ctx.stroke();
        
        // 水滴（生命の源）
        const droplets = Math.floor(3 + gp * 6);
        for (let d = 0; d < droplets; d++) {
            const t = d / droplets;
            // ベジェ曲線上の点を計算
            const dt = 1 - t;
            const px = dt * dt * dt * startX + 
                      3 * dt * dt * t * cp1x + 
                      3 * dt * t * t * cp2x + 
                      t * t * t * endX;
            const py = dt * dt * dt * startY + 
                      3 * dt * dt * t * cp1y + 
                      3 * dt * t * t * cp2y + 
                      t * t * t * (startY + (seededRandom() - 0.5) * 20);
            
            ctx.beginPath();
            ctx.arc(px, py, 0.8, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // 根のL-systemフラクタルネットワーク
    function drawLSystemRoot(x, y, angle, length, depth, maxDepth, generation) {
        if (depth > maxDepth || length < 2) return;
        
        const segments = 8;
        ctx.lineWidth = (maxDepth - depth + 1) * 0.5;
        ctx.beginPath();
        ctx.moveTo(x, y);
        
        let currentX = x;
        let currentY = y;
        
        for (let i = 1; i <= segments; i++) {
            const t = i / segments;
            // onが低いと整った線、高いと有機的に（係数を抑えめに）
            const noise = perlin.get(currentX * 0.05 + generation, currentY * 0.05 + depth) * on * on * 3;
            currentX += (length / segments) * Math.cos(angle) + noise;
            currentY += (length / segments) * Math.sin(angle) + noise;
            ctx.lineTo(currentX, currentY);
        }
        ctx.stroke();
        
        // 菌根菌（共生のシンボル）
        if (depth === maxDepth) {
            const mycoCount = Math.floor(2 + gp * 4);
            for (let m = 0; m < mycoCount; m++) {
                const mycoAngle = seededRandom() * Math.PI * 2;
                const mycoR = 3 + seededRandom() * 5;
                const mx = currentX + mycoR * Math.cos(mycoAngle);
                const my = currentY + mycoR * Math.sin(mycoAngle);
                
                ctx.beginPath();
                ctx.arc(mx, my, 0.5 + seededRandom() * 1, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        // L-system分岐ルール
        if (depth < maxDepth) {
            const branchAngle1 = angle - (Math.PI / 6 + goldenAngle * 0.1);
            const branchAngle2 = angle + (Math.PI / 6 + goldenAngle * 0.1);
            
            if (seededRandom() > 0.25) {
                drawLSystemRoot(currentX, currentY, branchAngle1, length * 0.75, depth + 1, maxDepth, generation);
            }
            if (seededRandom() > 0.25) {
                drawLSystemRoot(currentX, currentY, branchAngle2, length * 0.72, depth + 1, maxDepth, generation);
            }
        }
    }
    
    const rootDepth = Math.floor(2 + gp * 3);
    const rootCount = Math.floor(3 + gp * 5);
    
    for (let i = 0; i < rootCount; i++) {
        const angle = Math.PI / 2 + (i - rootCount / 2) * (Math.PI / (rootCount * 1.5));
        drawLSystemRoot(center, groundLevel, angle, 20 + gp * 25, 0, rootDepth, i);
    }
    
    // === 境界: エネルギーの膜 ===
    
    // 干渉波による振動する境界
    const boundaryWaves = Math.floor(3 + on * 5);
    
    for (let wave = 0; wave < boundaryWaves; wave++) {
        const amplitude = 3 + wave * 2;
        const freq1 = 0.08 + wave * 0.02;
        const freq2 = 0.12 + wave * 0.03;
        const offset = wave * 2;
        
        ctx.lineWidth = 0.3 + (boundaryWaves - wave) * 0.2;
        ctx.beginPath();
        
        for (let x = 30; x <= 270; x += 2) {
            // 干渉パターン
            const interference = Math.sin(x * freq1) + Math.sin(x * freq2);
            const y = groundLevel + offset + amplitude * interference;
            
            if (x === 30) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // === 上昇ゾーン: 芽の跳躍 ===
    
    const sproutHeight = 70 + gp * 50; // 高さを調整して枠内に収める
    
    // エネルギーの軌跡（残像フレーム）
    const afterglowFrames = Math.floor(5 + on * 8);
    
    for (let frame = 0; frame < afterglowFrames; frame++) {
        const t = frame / afterglowFrames;
        const opacity = 0.15 + (1 - t) * 0.3;
        const timeOffset = t * 0.5;
        
        ctx.lineWidth = (1 + gp * 2) * opacity * 3;
        ctx.beginPath();
        
        let sx = center;
        let sy = groundLevel;
        ctx.moveTo(sx, sy);
        
        const segments = 20;
        for (let i = 1; i <= segments; i++) {
            const s = i / segments;
            
            // 放物線的な加速（a·t²）
            const acceleration = Math.pow(s, 0.7 + timeOffset * 0.3);
            // onが低いと整った線、高いと有機的に（係数を抑えめに）
            const noise = perlin.get(sx * 0.04 + frame * 0.3, i * 0.5 + noiseOffset) * on * on * 4;
            
            sx = center + noise;
            sy = groundLevel - sproutHeight * acceleration;
            
            ctx.lineTo(sx, sy);
        }
        ctx.stroke();
    }
    
    // メインの芽（最前面）
    ctx.lineWidth = 2.5 + gp * 4;
    ctx.beginPath();
    
    let mainX = center;
    let mainY = groundLevel;
    ctx.moveTo(mainX, mainY);
    
    const mainSegments = 25;
    for (let i = 1; i <= mainSegments; i++) {
        const t = i / mainSegments;
        const acceleration = Math.pow(t, 0.75);
        // onが低いと整った線、高いと有機的に（係数を抑えめに）
        const noise = perlin.get(mainX * 0.04, i * 0.5 + noiseOffset) * on * on * 5;
        
        mainX = center + noise;
        mainY = groundLevel - sproutHeight * acceleration;
        
        ctx.lineTo(mainX, mainY);
    }
    ctx.stroke();
    
    // フィボナッチ螺旋（葉序 - phyllotaxis）
    const phyllotaxisCount = Math.floor(15 + gp * 35);
    
    for (let i = 0; i < phyllotaxisCount; i++) {
        const angle = i * goldenAngle;
        const radius = Math.sqrt(i) * (2 + gp * 3);
        const heightPos = (i / phyllotaxisCount) * sproutHeight;
        
        const px = mainX + radius * Math.cos(angle);
        const py = groundLevel - heightPos;
        
        // 唐松の針葉
        const needleLength = 3 + gp * 6;
        ctx.lineWidth = 0.3 + gp * 0.5;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(
            px + needleLength * Math.cos(angle + Math.PI / 2),
            py + needleLength * Math.sin(angle + Math.PI / 2)
        );
        ctx.stroke();
    }
    
    // === 地上ゾーン: 光の世界 ===
    
    // 盛岡の朝日（幾何学的太陽）- サイズ調整
    const sunRadius = 8 + gp * 6; // 小さく調整
    const sunX = 240; // 少し右に
    const sunY = 50;  // 少し上に
    
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sunX, sunY, sunRadius, 0, Math.PI * 2);
    ctx.stroke();
    
    // 太陽からの放射（パラメトリック）
    const sunRays = Math.floor(6 + gp * 10); // 本数を減らす
    for (let i = 0; i < sunRays; i++) {
        const angle = (i / sunRays) * Math.PI * 2;
        const innerR = sunRadius + 3; // 短く
        const outerR = innerR + 8 + gp * 8; // 短く
        
        ctx.lineWidth = 0.4 + gp * 0.6;
        ctx.beginPath();
        ctx.moveTo(sunX + innerR * Math.cos(angle), sunY + innerR * Math.sin(angle));
        ctx.lineTo(sunX + outerR * Math.cos(angle), sunY + outerR * Math.sin(angle));
        ctx.stroke();
    }
    
    // 光のスペクトル分解（プリズム効果）
    const spectrumBands = Math.floor(5 + gp * 12);
    
    for (let band = 0; band < spectrumBands; band++) {
        const startY = 40 + band * 3;
        const angle = -Math.PI / 3 + band * 0.05;
        const length = 30 + seededRandom() * (40 * gp);
        
        ctx.lineWidth = 0.2 + seededRandom() * 0.5;
        ctx.beginPath();
        
        const startX = sunX - sunRadius;
        for (let i = 0; i <= 10; i++) {
            const t = i / 10;
            const x = startX + length * t * Math.cos(angle);
            const y = startY + length * t * Math.sin(angle);
            const wave = Math.sin(t * Math.PI * 3) * 2 * on;
            
            if (i === 0) ctx.moveTo(x, y + wave);
            else ctx.lineTo(x, y + wave);
        }
        ctx.stroke();
    }
    
    // フレネル反射（芽の先端からの波紋）
    const tipX = mainX;
    const tipY = mainY;
    const fresnelRings = Math.floor(8 + gp * 15);
    
    for (let i = 0; i < fresnelRings; i++) {
        const t = i / fresnelRings;
        const radius = (i + 1) * (3 + gp * 2);
        const opacity = 1 - t * 0.8;
        
        ctx.lineWidth = 0.3 + opacity * 0.8;
        ctx.beginPath();
        
        const segments = 24;
        for (let j = 0; j <= segments; j++) {
            const angle = (j / segments) * Math.PI * 2;
            const noise = perlin.get(Math.cos(angle) * i * 0.3, Math.sin(angle) * i * 0.3 + noiseOffset) * on * 8;
            
            const r = radius + noise;
            const x = tipX + r * Math.cos(angle);
            const y = tipY + r * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // 芽の先端（エネルギーの集中点）
    ctx.beginPath();
    ctx.arc(tipX, tipY, 3 + gp * 4, 0, Math.PI * 2);
    ctx.fill();
    
    // 光子（粒子性）
    const photons = Math.floor(20 + gp * 50 * weight);
    
    for (let i = 0; i < photons; i++) {
        const x = 50 + seededRandom() * 200;
        const y = 30 + seededRandom() * (groundLevel - 60);
        const size = 0.3 + seededRandom() * 1.2;
        
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
}
