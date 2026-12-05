// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 4. 成長 - 100年の記憶を刻む年輪（統合版）
export function drawGrowth(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(4);
    
    // === 時間の影響を反転（過去=若い=細い、未来=成熟=太い） ===
    // stage 4では weight が逆になっているので修正
    const timeEffect = 2 - weight; // weightが0.67(未来)→1.33、weightが1.33(過去)→0.67
    
    // === 基本設定 ===
    const numYears = Math.floor(20 + gp * 60 * timeEffect); // 20〜80年（黒潰れ防止）
    const maxRadius = 110 * timeEffect;
    
    // 中心のわずかなずれ（成長の非対称性）
    const centerOffset = {
        x: (seededRandom() - 0.5) * 12 * on,
        y: (seededRandom() - 0.5) * 12 * on
    };
    
    // === 1. 中心の髄（pith）===
    const pithRadius = 2 + gp * 3;
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(center + centerOffset.x, center + centerOffset.y, pithRadius, 0, Math.PI * 2);
    ctx.fill();
    
    // 髄の周りの不規則な形状
    ctx.lineWidth = 0.3;
    ctx.beginPath();
    const pithSegments = 12;
    for (let i = 0; i <= pithSegments; i++) {
        const angle = (i / pithSegments) * Math.PI * 2;
        const r = pithRadius + (seededRandom() - 0.5) * 2;
        const x = center + centerOffset.x + r * Math.cos(angle);
        const y = center + centerOffset.y + r * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    
    // === 2. 気候変動パターンの生成（長期サイクル） ===
    // 盛岡の気候：寒冷期と温暖期の11年周期（太陽活動）+ ランダム変動
    function getClimateEffect(year) {
        const cycle11 = Math.sin(year * 2 * Math.PI / 11) * 0.3; // 11年周期
        const cycle3 = Math.sin(year * 2 * Math.PI / 3.7) * 0.2; // 短期変動
        const random = perlin.get(year * 0.08, noiseOffset * 0.5) * 0.4;
        return 0.7 + cycle11 + cycle3 + random; // 0.3〜1.3の範囲
    }
    
    // === 3. 成長段階による特性変化 ===
    function getGrowthPhase(year, totalYears) {
        const t = year / totalYears;
        if (t < 0.15) return { phase: 'juvenile', vigor: 0.5, regularity: 0.9 }; // 幼少期
        else if (t < 0.6) return { phase: 'growth', vigor: 1.2, regularity: 0.7 }; // 成長期
        else return { phase: 'mature', vigor: 0.8, regularity: 0.85 }; // 成熟期
    }
    
    // === 4. 年輪の描画（早材 + 晩材の二層構造） ===
    let currentRadius = pithRadius + 2;
    
    for (let year = 0; year < numYears; year++) {
        const yearProgress = year / numYears;
        const climate = getClimateEffect(year);
        const growthPhase = getGrowthPhase(year, numYears);
        
        // 年輪の幅（気候と成長段階に影響される）
        const baseWidth = (maxRadius - pithRadius) / numYears;
        const ringWidth = baseWidth * climate * growthPhase.vigor * timeEffect;
        
        // わずかな螺旋の捻れ（実際の木の特性）
        const spiralTwist = year * 0.003 * on;
        
        const segments = 96;
        
        // === 早材（Earlywood）: 春夏の成長、太く明るい ===
        const earlywoodWidth = ringWidth * 0.65;
        ctx.lineWidth = 0.2 + gp * 0.1; // さらに細く調整
        ctx.beginPath();
        
        for (let j = 0; j <= segments; j++) {
            const baseAngle = (j / segments) * Math.PI * 2;
            const angle = baseAngle + spiralTwist;
            
            // Perlinノイズで有機的な揺らぎ
            const noise = perlin.get(
                Math.cos(angle) * year * 0.12 + noiseOffset,
                Math.sin(angle) * year * 0.12
            ) * on * 6 * (1 - growthPhase.regularity);
            
            // 方向性のある変動（木の偏心成長）
            const directionalGrowth = Math.cos(angle - Math.PI / 4) * year * 0.05;
            
            const r = currentRadius + earlywoodWidth / 2 + noise + directionalGrowth;
            const x = center + centerOffset.x + r * Math.cos(angle);
            const y = center + centerOffset.y + r * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        
        // === 晩材（Latewood）: 秋冬の成長、細く濃い ===
        currentRadius += earlywoodWidth;
        const latewoodWidth = ringWidth * 0.35;
        
        // 晩材は濃く強調（寒冷地の特徴）
        ctx.lineWidth = 0.3 + gp * 0.15; // さらに細く調整
        ctx.beginPath();
        
        for (let j = 0; j <= segments; j++) {
            const baseAngle = (j / segments) * Math.PI * 2;
            const angle = baseAngle + spiralTwist;
            
            const noise = perlin.get(
                Math.cos(angle) * year * 0.12 + noiseOffset + 100,
                Math.sin(angle) * year * 0.12 + 100
            ) * on * 4 * (1 - growthPhase.regularity);
            
            const directionalGrowth = Math.cos(angle - Math.PI / 4) * year * 0.05;
            
            const r = currentRadius + latewoodWidth / 2 + noise + directionalGrowth;
            const x = center + centerOffset.x + r * Math.cos(angle);
            const y = center + centerOffset.y + r * Math.sin(angle);
            
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        
        currentRadius += latewoodWidth;
        
        // === 微細な導管パターン（5年おきに強調） ===
        if (year % 5 === 0 && on > 0.3) {
            const vesselCount = Math.floor(20 + on * 30);
            for (let v = 0; v < vesselCount; v++) {
                const angle = (v / vesselCount) * Math.PI * 2 + spiralTwist;
                const r = currentRadius - ringWidth / 2 + (seededRandom() - 0.5) * ringWidth * 0.8;
                const vx = center + centerOffset.x + r * Math.cos(angle);
                const vy = center + centerOffset.y + r * Math.sin(angle);
                
                ctx.beginPath();
                ctx.arc(vx, vy, 0.2 + seededRandom() * 0.4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    // === 5. 髄線（Medullary rays）: 中心から放射する組織 ===
    const numRays = Math.floor(12 + gp * 20); // 数を減らす
    ctx.lineWidth = 0.1 + on * 0.15; // より細く
    
    for (let i = 0; i < numRays; i++) {
        const angle = (i / numRays) * Math.PI * 2 + seededRandom() * 0.1;
        
        ctx.beginPath();
        ctx.moveTo(center + centerOffset.x + pithRadius * Math.cos(angle), 
                  center + centerOffset.y + pithRadius * Math.sin(angle));
        
        // 髄線は外側に向かって太く、波打つ
        const raySegments = Math.floor(30 + on * 30);
        for (let j = 1; j <= raySegments; j++) {
            const t = j / raySegments;
            const r = pithRadius + t * (currentRadius - pithRadius);
            
            // 年輪を横切るときの波打ち
            const wave = perlin.get(i * 1.5, t * 8 + noiseOffset) * on * 6;
            const rayAngle = angle + wave * 0.05;
            
            const x = center + centerOffset.x + r * Math.cos(rayAngle);
            const y = center + centerOffset.y + r * Math.sin(rayAngle);
            
            ctx.lineTo(x, y);
        }
        ctx.stroke();
    }
    
    // === 6. 表面の亀裂とひび割れ（外側に向かう放射状） ===
    if (gp > 0.5) {
        const numCracks = Math.floor((gp - 0.5) * 10); // 数を減らす
        ctx.lineWidth = 0.4 + gp * 0.5; // さらに細く調整
        
        for (let i = 0; i < numCracks; i++) {
            const angle = seededRandom() * Math.PI * 2;
            const startR = currentRadius * (0.85 + seededRandom() * 0.1);
            const endR = currentRadius * (0.95 + seededRandom() * 0.08);
            
            ctx.beginPath();
            ctx.moveTo(center + centerOffset.x + startR * Math.cos(angle),
                      center + centerOffset.y + startR * Math.sin(angle));
            
            // 亀裂は不規則に広がる
            const crackSegments = 8;
            for (let j = 1; j <= crackSegments; j++) {
                const t = j / crackSegments;
                const r = startR + t * (endR - startR);
                const wobble = (seededRandom() - 0.5) * 0.15;
                const crackAngle = angle + wobble;
                
                const x = center + centerOffset.x + r * Math.cos(crackAngle);
                const y = center + centerOffset.y + r * Math.sin(crackAngle);
                ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
    }
    
    // === 7. 樹皮への移行（最外層） ===
    if (timeEffect > 0.7) {
        const barkLayers = Math.floor(3 + on * 15);
        ctx.lineWidth = 0.3;
        
        for (let i = 0; i < barkLayers; i++) {
            const barkRadius = currentRadius + i * 2;
            ctx.beginPath();
            
            const barkSegments = 48;
            for (let j = 0; j <= barkSegments; j++) {
                const angle = (j / barkSegments) * Math.PI * 2;
                const roughness = perlin.get(
                    Math.cos(angle) * i * 2 + noiseOffset,
                    Math.sin(angle) * i * 2
                ) * on * 8;
                
                const r = barkRadius + roughness;
                const x = center + centerOffset.x + r * Math.cos(angle);
                const y = center + centerOffset.y + r * Math.sin(angle);
                
                if (j === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
        }
    }
}
