// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 3. 若木 - 風に揺れる生命（Perlinフロー）
export function drawSapling(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(3);
    
    const goldenAngle = (3 - Math.sqrt(5)) * Math.PI; // 137.5°
    
    // === Perlinノイズフロー（pattern_27/28風の表現） ===
    
    // パーティクルの設定（有機性に応じて密度を変化）
    const numParticles = Math.floor((300 + gp * 1200) * weight); // 300〜1500
    const numSteps = Math.floor(40 + on * 30); // 40〜70歩
    const stepLength = 0.6;
    
    // Perlinノイズのスケール（風の大きさ）
    const noiseScale = 0.01 + on * 0.02;
    
    // 各パーティクルの軌跡を描画
    for (let p = 0; p < numParticles; p++) {
        // ランダムな開始位置
        let x = 20 + seededRandom() * 260;
        let y = 20 + seededRandom() * 260;
        
        ctx.lineWidth = 0.15 + seededRandom() * 0.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        
        // パーティクルの軌跡
        for (let step = 0; step < numSteps; step++) {
            // Perlinノイズから角度を取得（-1〜1を0〜2πに変換）
            const noiseVal = perlin.get(x * noiseScale, y * noiseScale + noiseOffset);
            const angle = (noiseVal + 1.0) * Math.PI;
            
            // 次の位置へ移動
            x += Math.cos(angle) * stepLength;
            y += Math.sin(angle) * stepLength;
            
            // 境界チェック
            if (x < 15 || x > 285 || y < 15 || y > 285) break;
            
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // === 唐松の若木（真実の成長形態） ===
    
    const trunkHeight = 100 + gp * 90; // 若木の高さ
    const trunkBase = center + 95; // 根元を下に配置（上部に成長の余白）
    
    // 風の力を計算する関数（Perlinノイズから風圧を取得）
    function getWindForce(x, y) {
        const noiseVal = perlin.get(x * noiseScale, y * noiseScale + noiseOffset);
        // 風の角度と強さ
        const angle = (noiseVal + 1.0) * Math.PI;
        const strength = (Math.abs(noiseVal) * 0.5 + 0.5) * on;
        return {
            x: Math.cos(angle) * strength * 25,
            y: Math.sin(angle) * strength * 15
        };
    }
    
    // 風による揺れの軌跡（複数フレーム）
    const swayFrames = Math.floor(6 + on * 15);
    
    for (let frame = 0; frame < swayFrames; frame++) {
        const t = frame / swayFrames;
        const opacity = 0.1 + (1 - Math.abs(t - 0.5) * 2) * 0.35;
        
        // 主幹（風圧による湾曲）
        ctx.lineWidth = (1.8 + gp * 2.5) * opacity * 2.5;
        ctx.beginPath();
        
        let accumulatedWindX = 0; // 累積風圧
        
        const trunkSegments = 25;
        for (let i = 0; i <= trunkSegments; i++) {
            const heightRatio = i / trunkSegments;
            const ty = trunkBase - trunkHeight * heightRatio;
            
            // その高さでの風圧
            const wind = getWindForce(center, ty + frame * 8);
            
            // 高さに応じて風圧を蓄積（先端ほど大きく曲がる）
            accumulatedWindX += wind.x * Math.pow(heightRatio, 1.3) * 0.15;
            
            const tx = center + accumulatedWindX;
            
            if (i === 0) ctx.moveTo(tx, ty);
            else ctx.lineTo(tx, ty);
        }
        ctx.stroke();
    }
    
    // メインの主幹（最も明確）
    ctx.lineWidth = 2.8 + gp * 4;
    ctx.beginPath();
    
    let mainTrunkPoints = [];
    let mainAccumulatedWindX = 0;
    
    const mainSegments = 30;
    for (let i = 0; i <= mainSegments; i++) {
        const heightRatio = i / mainSegments;
        const ty = trunkBase - trunkHeight * heightRatio;
        
        const wind = getWindForce(center, ty);
        mainAccumulatedWindX += wind.x * Math.pow(heightRatio, 1.3) * 0.15;
        
        const tx = center + mainAccumulatedWindX + perlin.get(center * 0.02, i * 0.25 + noiseOffset) * on * 8;
        
        mainTrunkPoints.push({ x: tx, y: ty, wind: wind });
        
        if (i === 0) ctx.moveTo(tx, ty);
        else ctx.lineTo(tx, ty);
    }
    ctx.stroke();
    
    // 枝（輪生に近い配置 - 唐松の特徴）
    const branchWhorls = Math.floor(3 + gp * 5); // 段数
    
    for (let whorl = 0; whorl < branchWhorls; whorl++) {
        const whorlHeightRatio = 0.3 + (whorl / branchWhorls) * 0.6;
        const trunkIndex = Math.floor(whorlHeightRatio * mainTrunkPoints.length);
        const trunkPoint = mainTrunkPoints[Math.min(trunkIndex, mainTrunkPoints.length - 1)];
        
        // 各段に3-5本の枝（放射状）
        const branchesPerWhorl = Math.floor(3 + gp * 2);
        
        for (let b = 0; b < branchesPerWhorl; b++) {
            const branchAngle = (b / branchesPerWhorl) * Math.PI * 2 + whorl * 0.5; // 段ごとにずらす
            const branchLength = (18 + gp * 25) * (0.7 + whorlHeightRatio * 0.3); // 下の枝ほど長い
            
            // 枝は水平〜やや下垂
            const branchDownAngle = -Math.PI / 12; // 15度下向き
            
            ctx.lineWidth = 1.2 + gp * 1.8;
            ctx.beginPath();
            ctx.moveTo(trunkPoint.x, trunkPoint.y);
            
            let bx = trunkPoint.x;
            let by = trunkPoint.y;
            
            const branchSegments = 10;
            let accumulatedBranchWindX = 0;
            
            for (let j = 1; j <= branchSegments; j++) {
                const bt = j / branchSegments;
                
                // 枝の基本方向（水平+下垂）
                const horizontalDist = branchLength * bt * Math.cos(branchAngle);
                const verticalDist = branchLength * bt * Math.sin(branchDownAngle);
                
                // 風の影響（枝先ほど強い）
                const branchWind = getWindForce(bx, by);
                accumulatedBranchWindX += branchWind.x * bt * 0.25;
                
                bx = trunkPoint.x + horizontalDist * Math.cos(0) + accumulatedBranchWindX;
                by = trunkPoint.y - horizontalDist * Math.sin(0) + verticalDist;
                
                bx += perlin.get(bx * 0.04 + b, by * 0.04 + whorl) * on * 8;
                
                ctx.lineTo(bx, by);
            }
            ctx.stroke();
            
            // 短枝に針葉が束生（唐松の特徴）
            const shortBranches = Math.floor(5 + gp * 8);
            
            for (let s = 0; s < shortBranches; s++) {
                const st = (s + 1) / (shortBranches + 1);
                const sbx = trunkPoint.x + branchLength * st * Math.cos(branchAngle) * Math.cos(0) + accumulatedBranchWindX * st;
                const sby = trunkPoint.y - branchLength * st * Math.cos(branchAngle) * Math.sin(0) + branchLength * st * Math.sin(branchDownAngle);
                
                // 短枝に20-40本の針葉が束生（ロゼット状）
                const needlesPerCluster = Math.floor(10 + gp * 20);
                
                for (let n = 0; n < needlesPerCluster; n++) {
                    const needleAngle = (n / needlesPerCluster) * Math.PI * 2;
                    const needleLength = 2 + gp * 4;
                    
                    // 針葉も風の影響を受ける
                    const needleWind = getWindForce(sbx, sby);
                    const needleWindOffset = needleWind.x * 0.3;
                    
                    ctx.lineWidth = 0.15 + gp * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(sbx, sby);
                    ctx.lineTo(
                        sbx + needleLength * Math.cos(needleAngle) + needleWindOffset,
                        sby + needleLength * Math.sin(needleAngle)
                    );
                    ctx.stroke();
                }
            }
        }
    }
    
    // 長枝の針葉（主幹に螺旋状に単生）
    const longBranchNeedles = Math.floor(20 + gp * 40);
    
    for (let i = 0; i < longBranchNeedles; i++) {
        const angle = i * goldenAngle;
        const heightIndex = Math.floor((i / longBranchNeedles) * mainTrunkPoints.length);
        const trunkPoint = mainTrunkPoints[Math.min(heightIndex, mainTrunkPoints.length - 1)];
        
        const needleLength = 3 + gp * 5;
        const wind = getWindForce(trunkPoint.x, trunkPoint.y);
        
        ctx.lineWidth = 0.2 + gp * 0.3;
        ctx.beginPath();
        ctx.moveTo(trunkPoint.x, trunkPoint.y);
        ctx.lineTo(
            trunkPoint.x + needleLength * Math.cos(angle) + wind.x * 0.2,
            trunkPoint.y + needleLength * Math.sin(angle)
        );
        ctx.stroke();
    }
    
    // 根（地面との接続）
    const rootCount = Math.floor(4 + gp * 5);
    
    for (let r = 0; r < rootCount; r++) {
        const rootAngle = (r / rootCount) * Math.PI * 2;
        const rootLength = 18 + gp * 18;
        
        ctx.lineWidth = 1.2 + gp * 1.8;
        ctx.beginPath();
        ctx.moveTo(center, trunkBase);
        
        let rx = center;
        let ry = trunkBase;
        
        const rootSegments = 8;
        for (let j = 1; j <= rootSegments; j++) {
            const t = j / rootSegments;
            const downwardAngle = Math.PI / 2 + Math.PI / 6; // 下向き+広がる
            
            rx += (rootLength / rootSegments) * Math.cos(rootAngle);
            ry += (rootLength / rootSegments) * Math.sin(downwardAngle);
            rx += perlin.get(rx * 0.03 + r, ry * 0.03) * on * 8;
            
            ctx.lineTo(rx, ry);
        }
        ctx.stroke();
    }
}
