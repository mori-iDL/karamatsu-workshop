// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 6. 加工 - 時系列の加工プロセス（統合版）
export function drawProcessing(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(6);
    
    // === 画面を4分割するゾーン ===
    const zones = {
        topLeft: { x: 30, y: 30, w: 120, h: 120 },    // 原木の断面
        topRight: { x: 150, y: 30, w: 120, h: 120 },  // CNC切削
        bottomLeft: { x: 30, y: 150, w: 120, h: 120 }, // 手仕事
        bottomRight: { x: 150, y: 150, w: 120, h: 120 } // 完成した継手
    };
    
    // === 全体に透ける木目（背景）- gpで密度が劇的に変化 ===
    const baseGrain = Math.floor(20 + gp * 80 * weight); // 20〜100
    ctx.lineWidth = 0.1 + gp * 0.2; // 太さも変化
    
    for (let i = 0; i < baseGrain; i++) {
        const y = 30 + (i / baseGrain) * 240;
        ctx.beginPath();
        
        for (let x = 30; x <= 270; x += 2) {
            const noise = perlin.get(x * 0.02, i * 0.3 + noiseOffset) * on * 6 * (1 + weight * 0.5); // 振幅強化
            const finalY = y + noise;
            
            if (x === 30) ctx.moveTo(x, finalY);
            else ctx.lineTo(x, finalY);
        }
        ctx.stroke();
    }
    
    // === 1. 左上: 原木の断面と木取り ===
    const z1 = zones.topLeft;
    const ringCenterX = z1.x + z1.w / 2;
    const ringCenterY = z1.y + z1.h / 2;
    const numRings = Math.floor(8 + gp * 25 * weight); // weightで年輪数が変化
    
    // 中心の髄
    const pithSize = 1.5 + gp * 2;
    ctx.beginPath();
    ctx.arc(ringCenterX, ringCenterY, pithSize, 0, Math.PI * 2);
    ctx.fill();
    
    // 年輪（パラメータでダイナミックに変化）
    for (let i = 1; i <= numRings; i++) {
        const t = i / numRings;
        const baseRadius = t * (z1.w / 2 - 5);
        const isLatewood = (i % 2 === 0);
        
        // 線の太さをダイナミックに変化
        ctx.lineWidth = isLatewood ? 
            (0.3 + gp * 0.4 + weight * 0.2) : 
            (0.2 + gp * 0.2);
        
        ctx.beginPath();
        
        const segments = 48;
        for (let j = 0; j <= segments; j++) {
            const angle = (j / segments) * Math.PI * 2;
            // 有機性で揺らぎを強化
            const noise = perlin.get(
                Math.cos(angle) * i * 0.2 + noiseOffset,
                Math.sin(angle) * i * 0.2
            ) * on * 5 * (1 + weight * 0.5);
            
            const r = baseRadius + noise;
            const x = ringCenterX + r * Math.cos(angle);
            const y = ringCenterY + r * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }
    
    // === 木取り線（製材所での切断計画） ===
    // gpパラメータで木取りの複雑さが変化
    
    const logRadius = z1.w / 2 - 5;
    const kidoriComplexity = Math.floor(1 + gp * 3); // 1〜4段階
    
    ctx.lineWidth = 1.2 + gp * 1.2 + on * 0.5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.6)'; // 少し薄く
    
    if (kidoriComplexity >= 1) {
        // === パターン1: 基本の十字切り（心持ち材） ===
        // 中心を通る垂直線
        ctx.beginPath();
        ctx.moveTo(ringCenterX, ringCenterY - logRadius);
        ctx.lineTo(ringCenterX, ringCenterY + logRadius);
        ctx.stroke();
        
        // 中心を通る水平線
        ctx.beginPath();
        ctx.moveTo(ringCenterX - logRadius, ringCenterY);
        ctx.lineTo(ringCenterX + logRadius, ringCenterY);
        ctx.stroke();
    }
    
    if (kidoriComplexity >= 2) {
        // === パターン2: 板目材の切り出し ===
        const boardSpacing = logRadius * 0.5;
        
        // 左右の板材
        for (let side = -1; side <= 1; side += 2) {
            const xPos = ringCenterX + side * boardSpacing;
            ctx.beginPath();
            ctx.moveTo(xPos, ringCenterY - logRadius);
            ctx.lineTo(xPos, ringCenterY + logRadius);
            ctx.stroke();
        }
        
        // 上下の板材
        for (let side = -1; side <= 1; side += 2) {
            const yPos = ringCenterY + side * boardSpacing;
            ctx.beginPath();
            ctx.moveTo(ringCenterX - logRadius, yPos);
            ctx.lineTo(ringCenterX + logRadius, yPos);
            ctx.stroke();
        }
    }
    
    if (kidoriComplexity >= 3) {
        // === パターン3: 柾目材（放射状） ===
        const numRadialCuts = 4;
        
        for (let i = 0; i < numRadialCuts; i++) {
            const angle = (i / numRadialCuts) * Math.PI * 2 + Math.PI / 8;
            ctx.beginPath();
            ctx.moveTo(ringCenterX, ringCenterY);
            ctx.lineTo(
                ringCenterX + logRadius * Math.cos(angle),
                ringCenterY + logRadius * Math.sin(angle)
            );
            ctx.stroke();
        }
    }
    
    if (kidoriComplexity >= 4) {
        // === パターン4: 細かい分割（効率的な木取り） ===
        const fineSpacing = logRadius * 0.3;
        
        // 細かい縦線
        for (let i = -1; i <= 1; i++) {
            if (i === 0) continue;
            const xPos = ringCenterX + i * fineSpacing * 1.5;
            ctx.lineWidth = 0.6 + gp * 0.4;
            ctx.beginPath();
            ctx.moveTo(xPos, ringCenterY - logRadius * 0.7);
            ctx.lineTo(xPos, ringCenterY + logRadius * 0.7);
            ctx.stroke();
        }
    }
    
    // 手作業の揺らぎ（onパラメータ）
    if (on > 0.3) {
        // のこぎりの微細な揺れ
        const sawMarks = Math.floor(on * 20);
        ctx.lineWidth = 0.15 + on * 0.2;
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        
        for (let i = 0; i < sawMarks; i++) {
            const angle = seededRandom() * Math.PI * 2;
            const dist = seededRandom() * logRadius * 0.8;
            const x = ringCenterX + dist * Math.cos(angle);
            const y = ringCenterY + dist * Math.sin(angle);
            const len = 2 + seededRandom() * 4;
            
            ctx.beginPath();
            ctx.moveTo(x - len, y);
            ctx.lineTo(x + len, y);
            ctx.stroke();
        }
    }
    
    ctx.strokeStyle = 'black'; // 元に戻す
    
    // === 2. 右上: CNCによる切削 ===
    const z2 = zones.topRight;
    const cncCenterX = z2.x + z2.w / 2;
    const cncCenterY = z2.y + z2.h / 2;
    
    // CNCツールパス（フィボナッチ螺旋）- gpで密度が変化（黒潰れ防止）
    const spiralPoints = Math.floor(30 + gp * 250 * weight); // 30〜280点
    const goldenAngle = (3 - Math.sqrt(5)) * Math.PI;
    
    ctx.lineWidth = 0.15 + gp * 0.25; // 細めに調整
    
    for (let i = 1; i < spiralPoints; i++) {
        const t = i / spiralPoints;
        const angle = i * goldenAngle;
        const radius = Math.sqrt(i) * (z2.w / 2 - 10) / Math.sqrt(spiralPoints);
        
        const x1 = cncCenterX + radius * Math.cos(angle);
        const y1 = cncCenterY + radius * Math.sin(angle);
        
        const nextAngle = (i + 1) * goldenAngle;
        const nextRadius = Math.sqrt(i + 1) * (z2.w / 2 - 10) / Math.sqrt(spiralPoints);
        const x2 = cncCenterX + nextRadius * Math.cos(nextAngle);
        const y2 = cncCenterY + nextRadius * Math.sin(nextAngle);
        
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        
        // ビット跡（円弧）- 頻度を減らす
        if (i % 25 === 0 && on > 0.4) {
            ctx.lineWidth = 0.15;
            ctx.beginPath();
            ctx.arc(x1, y1, 0.6 + gp * 0.4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.lineWidth = 0.15 + gp * 0.25; // 戻す
        }
    }
    
    // 木屑の粒子（CNC切削による）- 密度を減らす
    const cncChips = Math.floor(8 + on * 30 * weight); // 8〜38個
    for (let i = 0; i < cncChips; i++) {
        const angle = seededRandom() * Math.PI * 2;
        const dist = seededRandom() * (z2.w / 2);
        const x = cncCenterX + dist * Math.cos(angle);
        const y = cncCenterY + dist * Math.sin(angle);
        const size = 0.2 + seededRandom() * (0.8 + on * 1.2); // サイズも調整
        
        ctx.beginPath();
        ctx.arc(x, y, size, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // CADグリッド（薄く）- gpで密度が変化
    if (gp > 0.3) {
        ctx.lineWidth = 0.1 + gp * 0.2;
        const gridStep = 20 - gp * 12; // 20〜8px（密度が上がる）
        
        for (let gx = z2.x; gx <= z2.x + z2.w; gx += gridStep) {
            ctx.beginPath();
            ctx.moveTo(gx, z2.y);
            ctx.lineTo(gx, z2.y + z2.h);
            ctx.stroke();
        }
        
        for (let gy = z2.y; gy <= z2.y + z2.h; gy += gridStep) {
            ctx.beginPath();
            ctx.moveTo(z2.x, gy);
            ctx.lineTo(z2.x + z2.w, gy);
            ctx.stroke();
        }
    }
    
    // === 3. 左下: 職人の手仕事 ===
    const z3 = zones.bottomLeft;
    
    // 鉋（かんな）の軌跡 - 長く連続した波（onで密度が劇的に変化）
    const planeStrokes = Math.floor(5 + on * 25 * weight); // 5〜30
    
    for (let i = 0; i < planeStrokes; i++) {
        const startY = z3.y + 10 + (i / planeStrokes) * (z3.h - 20);
        
        ctx.lineWidth = 0.3 + seededRandom() * (0.4 + on * 1.2); // 太さも変化
        ctx.beginPath();
        
        for (let x = z3.x + 5; x <= z3.x + z3.w - 5; x += 1.5) {
            const t = (x - z3.x - 5) / (z3.w - 10);
            
            // 鉋の波（手の揺らぎ + 力の強弱）- onで振幅が大きく変化
            const breath = Math.sin(t * Math.PI * 3) * on * 6; // 呼吸のリズム強化
            const tremor = perlin.get(x * 0.05, i + noiseOffset) * on * 8; // 揺らぎ強化
            
            const y = startY + breath + tremor;
            
            if (x === z3.x + 5) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // 鑿（のみ）の彫り跡 - V字型（onで数が劇的に変化）
    const chiselMarks = Math.floor(3 + on * 20 * weight); // 3〜23
    
    for (let i = 0; i < chiselMarks; i++) {
        const cx = z3.x + 15 + seededRandom() * (z3.w - 30);
        const cy = z3.y + 15 + seededRandom() * (z3.h - 30);
        const size = 2 + seededRandom() * (5 + on * 20); // サイズも変化
        const angle = seededRandom() * Math.PI * 2;
        
        ctx.lineWidth = 0.5 + seededRandom() * (0.8 + on * 1.5); // 太さも変化
        ctx.beginPath();
        
        const x1 = cx + size * Math.cos(angle - Math.PI / 6);
        const y1 = cy + size * Math.sin(angle - Math.PI / 6);
        const x2 = cx + size * Math.cos(angle + Math.PI / 6);
        const y2 = cy + size * Math.sin(angle + Math.PI / 6);
        
        ctx.moveTo(x1, y1);
        ctx.lineTo(cx, cy);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }
    
    // 木屑のカール（螺旋状）- gpとonで数と複雑さが変化
    const shavings = Math.floor(2 + gp * 20 * weight); // 2〜22
    
    for (let i = 0; i < shavings; i++) {
        const startX = z3.x + 20 + seededRandom() * (z3.w - 40);
        const startY = z3.y + 20 + seededRandom() * (z3.h - 40);
        
        ctx.lineWidth = 0.2 + seededRandom() * (0.3 + on * 0.8); // 太さも変化
        ctx.beginPath();
        
        const spiralTurns = 1.5 + seededRandom() * (2 + gp * 4); // 複雑さ増加
        const spiralRadius = 4 + seededRandom() * (8 + gp * 10); // サイズも増加
        const points = 30;
        
        for (let j = 0; j <= points; j++) {
            const t = j / points;
            const angle = t * Math.PI * 2 * spiralTurns;
            const r = spiralRadius * t;
            
            const x = startX + r * Math.cos(angle);
            const y = startY + r * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // === 4. 右下: 完成した継手（蟻継ぎ）- 組み合わせによる強固な一体化 ===
    const z4 = zones.bottomRight;
    const jointCenterX = z4.x + z4.w / 2;
    const jointCenterY = z4.y + z4.h / 2;
    
    // gpで継手の複雑さが劇的に変化
    const numTeeth = Math.floor(1 + gp * 7 * weight); // 1〜8の歯（少なめに）
    const jointWidth = (z4.w - 25) * (0.6 + gp * 0.4); // 60%〜100%（幅も劇的に変化）
    const jointHeight = 20 + gp * 55 + weight * 12; // 高さも劇的に変化
    
    // 蟻の角度がパラメータで劇的に変化（gpが高いほど急角度）
    const dovetailAngle = 0.1 + gp * 0.4; // 0.1〜0.5（浅い〜急）
    
    // 蟻の幅の比率（gpで劇的に変化）
    const teethWidthRatio = 0.25 + gp * 0.45; // 0.25〜0.7（狭い〜広い）
    
    // === 組み合わせの進行度（gpで変化） ===
    // gpが低い：分離状態（加工直後）
    // gpが高い：完全結合（強固な一体化）
    const assemblyProgress = Math.pow(gp, 1.8); // 0〜1（より指数関数的に変化）
    const gapSize = (1 - assemblyProgress) * 35; // 35px〜0px（隙間を大きく）
    
    ctx.lineWidth = 0.5 + gp * 1 + weight * 0.5; // 太さも劇的に変化
    
    // 上側のピース（凸）- 隙間分だけ上にオフセット
    const upperOffsetY = -gapSize / 2;
    
    ctx.beginPath();
    ctx.moveTo(jointCenterX - jointWidth / 2, jointCenterY - jointHeight / 2 + upperOffsetY);
    
    for (let i = 0; i < numTeeth; i++) {
        const baseT = i / numTeeth;
        const nextBaseT = (i + 1) / numTeeth;
        const teethWidth = teethWidthRatio / numTeeth;
        
        const t1 = baseT;
        const t2 = baseT + (1 - teethWidthRatio) / (2 * numTeeth);
        const t3 = baseT + (1 + teethWidthRatio) / (2 * numTeeth);
        const t4 = nextBaseT;
        
        const x1 = jointCenterX - jointWidth / 2 + t1 * jointWidth;
        const x2 = jointCenterX - jointWidth / 2 + t2 * jointWidth;
        const x3 = jointCenterX - jointWidth / 2 + t3 * jointWidth;
        const x4 = jointCenterX - jointWidth / 2 + t4 * jointWidth;
        
        const y1 = jointCenterY - jointHeight / 2 + upperOffsetY;
        const y2 = jointCenterY - jointHeight / 2 + jointHeight * dovetailAngle + upperOffsetY;
        
        // 手作業の微細な揺らぎ（onパラメータ）
        const tremor1 = perlin.get(i * 0.8, noiseOffset) * on * 2 * (1 - assemblyProgress * 0.8);
        const tremor2 = perlin.get(i * 0.8 + 0.3, noiseOffset) * on * 2 * (1 - assemblyProgress * 0.8);
        
        // 台形の蟻（角度が変化する）
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2 + tremor1, y2);
        ctx.lineTo(x3 + tremor2, y2);
        ctx.lineTo(x4, y1);
    }
    ctx.lineTo(jointCenterX + jointWidth / 2, jointCenterY - jointHeight / 2 + upperOffsetY);
    ctx.stroke();
    
    // 下側のピース（凹）- 隙間分だけ下にオフセット
    const lowerOffsetY = gapSize / 2;
    
    ctx.beginPath();
    ctx.moveTo(jointCenterX - jointWidth / 2, jointCenterY + jointHeight / 2 + lowerOffsetY);
    
    for (let i = 0; i < numTeeth; i++) {
        const baseT = i / numTeeth;
        const nextBaseT = (i + 1) / numTeeth;
        const teethWidth = teethWidthRatio / numTeeth;
        
        const t1 = baseT;
        const t2 = baseT + (1 - teethWidthRatio) / (2 * numTeeth);
        const t3 = baseT + (1 + teethWidthRatio) / (2 * numTeeth);
        const t4 = nextBaseT;
        
        const x1 = jointCenterX - jointWidth / 2 + t1 * jointWidth;
        const x2 = jointCenterX - jointWidth / 2 + t2 * jointWidth;
        const x3 = jointCenterX - jointWidth / 2 + t3 * jointWidth;
        const x4 = jointCenterX - jointWidth / 2 + t4 * jointWidth;
        
        const y1 = jointCenterY + jointHeight / 2 + lowerOffsetY;
        const y2 = jointCenterY + jointHeight / 2 - jointHeight * dovetailAngle + lowerOffsetY;
        
        // 手作業の微細な揺らぎ（組み合わせが進むと減少）
        const tremor1 = perlin.get(i * 0.8 + 100, noiseOffset) * on * 2 * (1 - assemblyProgress * 0.8);
        const tremor2 = perlin.get(i * 0.8 + 100.3, noiseOffset) * on * 2 * (1 - assemblyProgress * 0.8);
        
        // 凹んだ部分
        ctx.lineTo(x1, y1);
        ctx.lineTo(x2 + tremor1, y2);
        ctx.lineTo(x3 + tremor2, y2);
        ctx.lineTo(x4, y1);
    }
    ctx.lineTo(jointCenterX + jointWidth / 2, jointCenterY + jointHeight / 2 + lowerOffsetY);
    ctx.stroke();
    
    // === 組み合わせの過程を視覚化 ===
    
    // 1. 組み合わせ方向の矢印（gpが低い時=分離状態）
    if (assemblyProgress < 0.7) {
        const arrowOpacity = (1 - assemblyProgress);
        ctx.lineWidth = 1 + (1 - assemblyProgress) * 1.5; // より太く
        ctx.strokeStyle = `rgba(0, 0, 0, ${arrowOpacity})`;
        
        // 上から下への矢印（上側のピース）- より長く
        const arrowY1 = jointCenterY - jointHeight / 2 - gapSize / 2 - 12;
        const arrowLen = 10 + gapSize * 0.2;
        ctx.beginPath();
        ctx.moveTo(jointCenterX, arrowY1);
        ctx.lineTo(jointCenterX, arrowY1 + arrowLen);
        ctx.stroke();
        // 矢印の先端（より大きく）
        ctx.lineWidth = 1.2 + (1 - assemblyProgress) * 1.8;
        ctx.beginPath();
        ctx.moveTo(jointCenterX - 4, arrowY1 + arrowLen - 5);
        ctx.lineTo(jointCenterX, arrowY1 + arrowLen);
        ctx.lineTo(jointCenterX + 4, arrowY1 + arrowLen - 5);
        ctx.stroke();
        
        // 下から上への矢印（下側のピース）
        const arrowY2 = jointCenterY + jointHeight / 2 + gapSize / 2 + 12;
        ctx.lineWidth = 1 + (1 - assemblyProgress) * 1.5;
        ctx.beginPath();
        ctx.moveTo(jointCenterX, arrowY2);
        ctx.lineTo(jointCenterX, arrowY2 - arrowLen);
        ctx.stroke();
        // 矢印の先端
        ctx.lineWidth = 1.2 + (1 - assemblyProgress) * 1.8;
        ctx.beginPath();
        ctx.moveTo(jointCenterX - 4, arrowY2 - arrowLen + 5);
        ctx.lineTo(jointCenterX, arrowY2 - arrowLen);
        ctx.lineTo(jointCenterX + 4, arrowY2 - arrowLen + 5);
        ctx.stroke();
        
        ctx.strokeStyle = 'black'; // 元に戻す
    }
    
    // 2. 結合部の圧縮波紋（gpが高い時=結合状態）- より強化
    if (assemblyProgress > 0.3) {
        const compressionWaves = Math.floor(4 + assemblyProgress * 12); // 4〜16波
        ctx.lineWidth = 0.2 + assemblyProgress * 0.4; // より太く
        
        for (let i = 0; i < compressionWaves; i++) {
            const t = i / compressionWaves;
            const waveY = jointCenterY + (t - 0.5) * (jointHeight + lowerOffsetY - upperOffsetY - 8);
            const waveAmplitude = (1 - Math.abs(t - 0.5) * 2) * assemblyProgress * 5; // 振幅を大きく
            
            ctx.beginPath();
            for (let x = jointCenterX - jointWidth / 2 + 5; x <= jointCenterX + jointWidth / 2 - 5; x += 1.5) {
                const xNorm = (x - (jointCenterX - jointWidth / 2 + 5)) / (jointWidth - 10);
                const wave = Math.sin(xNorm * Math.PI * 3) * waveAmplitude; // 波の数も増加
                const y = waveY + wave;
                
                if (x === jointCenterX - jointWidth / 2 + 5) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }
    
    // 3. 応力分散の放射線（gpが高い時）- より強化
    if (assemblyProgress > 0.5) {
        const stressLines = Math.floor((assemblyProgress - 0.5) * 32); // 0〜16本（より多く）
        ctx.lineWidth = 0.3 + assemblyProgress * 0.5; // より太く
        
        for (let i = 0; i < stressLines; i++) {
            const angle = (i / stressLines) * Math.PI * 2;
            const startRadius = jointWidth / 5;
            const endRadius = jointWidth / 2; // より長く
            
            const x1 = jointCenterX + startRadius * Math.cos(angle);
            const y1 = jointCenterY + startRadius * Math.sin(angle);
            const x2 = jointCenterX + endRadius * Math.cos(angle);
            const y2 = jointCenterY + endRadius * Math.sin(angle);
            
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
    }
    
    // 4. 木材繊維の連続性（完全結合時）- より強化
    if (assemblyProgress > 0.7) {
        const fiberLines = Math.floor((assemblyProgress - 0.7) * 50); // 0〜15本
        ctx.lineWidth = 0.25 + assemblyProgress * 0.35; // より太く
        
        for (let i = 0; i < fiberLines; i++) {
            const xPos = jointCenterX - jointWidth / 2 + 10 + (i / fiberLines) * (jointWidth - 20);
            
            ctx.beginPath();
            // 上側から中心を通って下側へ（繊維の連続性）
            ctx.moveTo(xPos, jointCenterY - jointHeight / 2 + upperOffsetY + 5);
            
            // 中心部でわずかに波打つ（結合部の痕跡）
            const segments = 10;
            for (let j = 1; j <= segments; j++) {
                const t = j / segments;
                const y = jointCenterY - jointHeight / 2 + upperOffsetY + 5 + 
                         t * (jointHeight + lowerOffsetY - upperOffsetY - 10);
                const wave = Math.sin(t * Math.PI) * (1 - assemblyProgress) * 2 * on;
                
                ctx.lineTo(xPos + wave, y);
            }
            ctx.stroke();
        }
    }
    
    // 5. 継手の側面の詳細（gpが高いと追加）
    if (gp > 0.4) {
        ctx.lineWidth = 0.3 + gp * 0.4;
        
        // 左右の側面線（組み合わせに応じてオフセット）
        ctx.beginPath();
        ctx.moveTo(jointCenterX - jointWidth / 2, jointCenterY - jointHeight / 2 + upperOffsetY);
        ctx.lineTo(jointCenterX - jointWidth / 2, jointCenterY + jointHeight / 2 + lowerOffsetY);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(jointCenterX + jointWidth / 2, jointCenterY - jointHeight / 2 + upperOffsetY);
        ctx.lineTo(jointCenterX + jointWidth / 2, jointCenterY + jointHeight / 2 + lowerOffsetY);
        ctx.stroke();
    }
    
    // 断面の年輪（継手に刻まれた時間の記憶）- gpで密度が変化
    const jointRings = Math.floor(3 + gp * 18 * weight); // 3〜21
    ctx.lineWidth = 0.15 + gp * 0.3; // 太さも変化
    
    // 年輪の範囲を組み合わせ状態に応じて調整
    const ringStartY = jointCenterY - jointHeight / 2 + upperOffsetY + 10;
    const ringEndY = jointCenterY + jointHeight / 2 + lowerOffsetY - 10;
    const ringHeight = ringEndY - ringStartY;
    
    for (let i = 0; i < jointRings; i++) {
        const y = ringStartY + (i / jointRings) * ringHeight;
        
        ctx.beginPath();
        for (let x = jointCenterX - jointWidth / 2 + 10; x <= jointCenterX + jointWidth / 2 - 10; x += 2) {
            const noise = perlin.get(x * 0.05, i * 0.4 + noiseOffset) * on * 4 * (1 + weight); // 振幅強化
            const finalY = y + noise;
            
            if (x === jointCenterX - jointWidth / 2 + 10) ctx.moveTo(x, finalY);
            else ctx.lineTo(x, finalY);
        }
        ctx.stroke();
    }
    
    // 精密な寸法線（デジタルと手の融合の象徴）- 組み合わせ完成時に表示
    if (gp > 0.5 && assemblyProgress > 0.7) {
        ctx.lineWidth = 0.25 + assemblyProgress * 0.3;
        
        // 水平寸法線（組み合わせ状態に応じて位置調整）
        const dimY = jointCenterY + jointHeight / 2 + lowerOffsetY + 12;
        ctx.beginPath();
        ctx.moveTo(jointCenterX - jointWidth / 2, dimY);
        ctx.lineTo(jointCenterX + jointWidth / 2, dimY);
        ctx.moveTo(jointCenterX - jointWidth / 2, dimY - 3);
        ctx.lineTo(jointCenterX - jointWidth / 2, dimY + 3);
        ctx.moveTo(jointCenterX + jointWidth / 2, dimY - 3);
        ctx.lineTo(jointCenterX + jointWidth / 2, dimY + 3);
        ctx.stroke();
        
        // 垂直寸法線（組み合わせの高さ）
        if (assemblyProgress > 0.9) {
            const dimX = jointCenterX + jointWidth / 2 + 8;
            ctx.beginPath();
            ctx.moveTo(dimX, ringStartY);
            ctx.lineTo(dimX, ringEndY);
            ctx.moveTo(dimX - 2, ringStartY);
            ctx.lineTo(dimX + 2, ringStartY);
            ctx.moveTo(dimX - 2, ringEndY);
            ctx.lineTo(dimX + 2, ringEndY);
            ctx.stroke();
        }
    }
    
    // === 全体の境界線（4つのゾーンを明確に） ===
    ctx.lineWidth = 0.5;
    
    // 中央の十字
    ctx.beginPath();
    ctx.moveTo(center, 30);
    ctx.lineTo(center, 270);
    ctx.moveTo(30, center);
    ctx.lineTo(270, center);
    ctx.stroke();
}
