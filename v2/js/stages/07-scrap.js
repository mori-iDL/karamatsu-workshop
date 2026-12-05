// 自動生成: tools/extract-stages.mjs が旧版 index.html から一字一句そのまま取り出したもの。
// 図柄を変えるときは、このファイルを直接直してよい（旧版との一致は tools/verify.mjs で確かめる）。
import { seededRandom, resetRandomForStage, perlin, noiseOffset } from '../core.js';

// 7. 端材 - 散らばる記憶、集まる予感（統合版）
export function drawScrap(ctx, center, gp, on, weight) {
    // シードをリセット（同じパラメータなら同じ結果を保証）
    resetRandomForStage(7);
    
    // === 時間による物語の変化（強調版） ===
    // weight < 1: 切断直後、外側に散らばる（過去）
    // weight = 1: 最大散乱状態（現在）
    // weight > 1: 中心への引き寄せの予感（未来→Stage 8へ）
    const scatterAmount = Math.sin((weight - 0.33) * Math.PI); // 0→1→0
    const pullToCenter = weight > 1 ? Math.pow((weight - 1) * 1.5, 1.5) : 0; // より指数的な引力
    
    // 端材の数（gpで増加）
    const numFragments = Math.floor(12 + gp * 45);
    const goldenAngle = 137.5 * (Math.PI / 180); // 黄金角
    
    for (let i = 0; i < numFragments; i++) {
        const t = i / numFragments;
        
        // === フィボナッチ配置（黄金角）- より外側に ===
        const angle = i * goldenAngle;
        const baseRadius = 40 + t * 100; // より外側（30→40、90→100）
        
        // 時間による散らばり（より大きく散らばる）
        const scatter = baseRadius * scatterAmount * (1.2 + seededRandom() * 0.6);
        const finalRadius = baseRadius * 0.2 + scatter; // より散らばる
        
        // 未来への引き寄せ（Stage 8への予感）- 引力を強化
        const pulledRadius = finalRadius * (1 - pullToCenter * 0.8);
        
        // 有機的な揺らぎ
        const noise = perlin.get(i * 0.3, noiseOffset) * on * 6;
        
        const x = center + (pulledRadius + noise) * Math.cos(angle);
        const y = center + (pulledRadius + noise) * Math.sin(angle);
        
        // === 落下の軌跡（切断点からの軌跡） ===
        if (scatterAmount > 0.2) {
            const originX = center + baseRadius * 0.2 * Math.cos(angle);
            const originY = center + baseRadius * 0.2 * Math.sin(angle);
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.1 + scatterAmount * 0.15})`;
            ctx.lineWidth = 0.15;
            ctx.beginPath();
            ctx.moveTo(originX, originY);
            
            // ベジェ曲線で自然な軌跡
            const cpx = (originX + x) / 2 + (seededRandom() - 0.5) * 30 * on;
            const cpy = (originY + y) / 2 + (seededRandom() - 0.5) * 30 * on;
            ctx.quadraticCurveTo(cpx, cpy, x, y);
            ctx.stroke();
            ctx.strokeStyle = 'black';
        }
        
        // === 端材の形状とサイズ（多様なバリエーション） ===
        // 確率的に形状を選択（ブロックは10%のみ）
        const rand = seededRandom();
        let fragmentType;
        if (rand < 0.1) {
            fragmentType = 1; // ブロック（10%）
        } else if (rand < 0.35) {
            fragmentType = 0; // 円形（25%）
        } else if (rand < 0.65) {
            fragmentType = 3; // 有機的（30%）
        } else {
            fragmentType = 4; // 不規則な破片（35%）
        }
        
        const size = (6 + seededRandom() * 20 + t * 12) * (0.5 + gp * 0.5);
        const rotationAngle = angle + seededRandom() * Math.PI;
        
        // 黄金比
        const phi = (1 + Math.sqrt(5)) / 2;
        
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotationAngle);
        
        // === 年輪の詳細表現 ===
        const rings = Math.floor(2 + gp * 7);
        
        for (let j = 0; j < rings; j++) {
            const ringT = j / rings;
            const r = (j + 1) * (size / (rings * 1.8));
            
            // 髄からの距離で濃淡（中心=若い=薄い、外側=古い=濃い）
            const density = 0.3 + ringT * 0.5;
            
            // 早材と晩材の表現（交互に太さを変える）
            const isLatewood = j % 2 === 1;
            ctx.lineWidth = isLatewood ? 0.5 + gp * 0.3 : 0.25 + gp * 0.15;
            ctx.strokeStyle = `rgba(0, 0, 0, ${density})`;
            
            ctx.beginPath();
            
            // 形状による描画
            if (fragmentType === 0) {
                // 円形の断面（丸太）
                const segments = 20;
                for (let k = 0; k <= segments; k++) {
                    const a = (k / segments) * Math.PI * 2;
                    const noise = perlin.get(k * 0.5 + i, j * 0.3) * on * 6;
                    const px = (r + noise) * Math.cos(a);
                    const py = (r + noise) * Math.sin(a);
                    if (k === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
            } else if (fragmentType === 1) {
                // 黄金比の矩形ブロック（縦長）
                const w = r * 2;
                const h = w * phi;
                const grainNoise = perlin.get(i * 0.3, j * 0.2) * on * 6;
                ctx.rect(-w / 2 + grainNoise, -h / 2, w, h);
            } else if (fragmentType === 2) {
                // 黄金比の矩形タイル（横長）
                const h = r * 2;
                const w = h * phi;
                const grainNoise = perlin.get(i * 0.3, j * 0.2) * on * 6;
                ctx.rect(-w / 2, -h / 2 + grainNoise, w, h);
            } else if (fragmentType === 3) {
                // 有機的な形状（Perlin noiseベース）
                const segments = 16;
                for (let k = 0; k <= segments; k++) {
                    const a = (k / segments) * Math.PI * 2;
                    const organicNoise = perlin.get(
                        Math.cos(a) * 0.5 + i * 0.2, 
                        Math.sin(a) * 0.5 + j * 0.3
                    ) * on * 8;
                    const radiusVar = r * (1 + organicNoise / r);
                    const px = radiusVar * Math.cos(a);
                    const py = radiusVar * Math.sin(a);
                    if (k === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
            } else {
                // 不規則な破片（割れた形）
                const segments = 8;
                for (let k = 0; k <= segments; k++) {
                    const a = (k / segments) * Math.PI * 1.6; // 約3/4円
                    const noise = perlin.get(k * 0.5 + i, j * 0.3) * on * 6;
                    const radiusVar = r + noise + (k % 2) * 3;
                    const px = radiusVar * Math.cos(a);
                    const py = radiusVar * Math.sin(a);
                    if (k === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
            }
            ctx.stroke();
        }
        
        // === フラクタル断片（大きな端材の周りに小さな破片） ===
        if (size > 15 && gp > 0.4) {
            const numSubFragments = Math.floor(2 + gp * 4);
            for (let sub = 0; sub < numSubFragments; sub++) {
                const subAngle = (sub / numSubFragments) * Math.PI * 2;
                const subDist = size * 0.7 + seededRandom() * size * 0.3;
                const subX = subDist * Math.cos(subAngle);
                const subY = subDist * Math.sin(subAngle);
                const subSize = size * (0.15 + seededRandom() * 0.15);
                
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.4 + seededRandom() * 0.3})`;
                ctx.lineWidth = 0.3;
                ctx.beginPath();
                
                const subSegments = 6;
                for (let k = 0; k <= subSegments; k++) {
                    const a = (k / subSegments) * Math.PI * 2;
                    const px = subX + subSize * Math.cos(a);
                    const py = subY + subSize * Math.sin(a);
                    if (k === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.stroke();
            }
        }
        
        ctx.restore();
    }
    
    ctx.strokeStyle = 'black'; // リセット
    
    // === 端材の位置を配列に保存（後で使用） ===
    const fragmentPositions = [];
    for (let i = 0; i < numFragments; i++) {
        const t = i / numFragments;
        const angle = i * goldenAngle;
        const baseRadius = 30 + t * 90;
        const scatter = baseRadius * scatterAmount * (0.8 + seededRandom() * 0.4);
        const finalRadius = baseRadius * 0.3 + scatter;
        const pulledRadius = finalRadius * (1 - pullToCenter * 0.6);
        const noise = perlin.get(i * 0.3, noiseOffset) * on * 6;
        
        fragmentPositions.push({
            x: center + (pulledRadius + noise) * Math.cos(angle),
            y: center + (pulledRadius + noise) * Math.sin(angle)
        });
    }
    
    // === 端材同士の有機的なつながり（創造的活用）- 強調版 ===
    if (gp > 0.2) { // 閾値を下げて早く表示
        // 近い端材同士を結合して新しい価値を創造
        const connectionThreshold = 45 + (1 - gp) * 35; // より広い範囲で繋がる
        const connections = []; // 結合ペアを記録
        
        for (let i = 0; i < fragmentPositions.length; i++) {
            const p1 = fragmentPositions[i];
            
            for (let j = i + 1; j < fragmentPositions.length; j++) {
                const p2 = fragmentPositions[j];
                const dist = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
                
                if (dist < connectionThreshold) {
                    connections.push({ p1, p2, dist });
                }
            }
        }
        
        // === 結合線の描画（端材活用のつながり）- より太く濃く ===
        for (const conn of connections) {
            const { p1, p2, dist } = conn;
            
            // 距離が近いほど強い結合
            const strength = 1 - dist / connectionThreshold;
            const opacity = 0.2 + strength * (0.4 + gp * 0.4); // より濃く
            const lineWidth = 0.6 + strength * (1.2 + gp * 1.8); // より太く
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
            ctx.lineWidth = lineWidth;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            
            // 有機的な曲線で結合
            const midX = (p1.x + p2.x) / 2;
            const midY = (p1.y + p2.y) / 2;
            const curveOffset = perlin.get(midX * 0.02, midY * 0.02) * on * 6;
            const perpX = -(p2.y - p1.y) / dist;
            const perpY = (p2.x - p1.x) / dist;
            
            ctx.quadraticCurveTo(
                midX + perpX * curveOffset,
                midY + perpY * curveOffset,
                p2.x, p2.y
            );
            ctx.stroke();
        }
        
        // === クラスター（端材集合体）の視覚化 ===
        // 強く結合された端材群を見つける
        const clusters = [];
        const visited = new Set();
        
        for (let i = 0; i < fragmentPositions.length; i++) {
            if (visited.has(i)) continue;
            
            const cluster = [i];
            visited.add(i);
            
            // 深さ優先探索でクラスターを構築
            const stack = [i];
            while (stack.length > 0) {
                const current = stack.pop();
                const p1 = fragmentPositions[current];
                
                for (let j = 0; j < fragmentPositions.length; j++) {
                    if (visited.has(j)) continue;
                    
                    const p2 = fragmentPositions[j];
                    const dist = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
                    
                    if (dist < connectionThreshold * 0.8) {
                        cluster.push(j);
                        visited.add(j);
                        stack.push(j);
                    }
                }
            }
            
            if (cluster.length >= 2) {
                clusters.push(cluster);
            }
        }
        
        // === 各クラスターに「付加価値」を表現 ===
        for (const cluster of clusters) {
            if (cluster.length < 2) continue;
            
            // クラスターの中心を計算
            let cx = 0, cy = 0;
            for (const idx of cluster) {
                cx += fragmentPositions[idx].x;
                cy += fragmentPositions[idx].y;
            }
            cx /= cluster.length;
            cy /= cluster.length;
            
            // クラスターのサイズを計算
            let maxDist = 0;
            for (const idx of cluster) {
                const p = fragmentPositions[idx];
                const dist = Math.sqrt((p.x - cx) ** 2 + (p.y - cy) ** 2);
                maxDist = Math.max(maxDist, dist);
            }
            
            // === 付加価値の表現（幾何学的な美、機能的な構造） ===
            const phi = (1 + Math.sqrt(5)) / 2;
            const valueSize = maxDist * 0.6;
            
            ctx.save();
            ctx.translate(cx, cy);
            
            // 1. 黄金比の螺旋（デザイン的価値）- より目立たせる
            if (cluster.length >= 3 && gp > 0.4) { // 閾値を下げる
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.2 + gp * 0.25})`;
                ctx.lineWidth = 0.8 + gp * 1.2;
                ctx.beginPath();
                
                const spiralSegments = 30;
                for (let i = 0; i <= spiralSegments; i++) {
                    const t = i / spiralSegments;
                    const angle = t * Math.PI * 3;
                    const r = valueSize * t / phi;
                    const px = r * Math.cos(angle);
                    const py = r * Math.sin(angle);
                    
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.stroke();
            }
            
            // 2. 放射状の構造線（機能的価値・強度）- より太く
            if (cluster.length >= 2) {
                const numRays = cluster.length;
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.15 + gp * 0.2})`;
                ctx.lineWidth = 0.5 + gp * 0.8;
                
                for (let i = 0; i < numRays; i++) {
                    const angle = (i / numRays) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.moveTo(0, 0);
                    ctx.lineTo(valueSize * Math.cos(angle), valueSize * Math.sin(angle));
                    ctx.stroke();
                }
            }
            
            // 3. 個々人の価値（ユニークな模様）
            if (cluster.length >= 4 && gp > 0.6) {
                // クラスターIDに基づくユニークな模様
                const seed = cluster.reduce((a, b) => a + b, 0);
                const numLines = 3 + (seed % 6);
                
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.08 + gp * 0.12})`;
                ctx.lineWidth = 0.4;
                
                for (let i = 0; i < numLines; i++) {
                    const t = i / numLines;
                    const angle = t * Math.PI * 2 + seed * 0.1;
                    const r1 = valueSize * 0.3;
                    const r2 = valueSize * 0.8;
                    const offset = Math.sin(seed + i) * valueSize * 0.2;
                    
                    ctx.beginPath();
                    ctx.moveTo(r1 * Math.cos(angle), r1 * Math.sin(angle) + offset);
                    ctx.lineTo(r2 * Math.cos(angle), r2 * Math.sin(angle) - offset);
                    ctx.stroke();
                }
            }
            
            ctx.restore();
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === ボロノイ図風の領域線（可能性の境界）- より表示しやすく ===
    if (gp > 0.15 || on > 0.15) { // 閾値を下げて早く表示
        // より多くの端材間の接続線を描く（ボロノイ風の網目）
        const maxConnections = Math.floor(3 + gp * 5); // 各端材から3-8本の接続
        
        for (let i = 0; i < fragmentPositions.length; i++) {
            const p1 = fragmentPositions[i];
            
            // 距離の近い端材を見つけて接続
            const distances = [];
            for (let j = 0; j < fragmentPositions.length; j++) {
                if (i !== j) {
                    const p2 = fragmentPositions[j];
                    const dist = Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);
                    distances.push({ index: j, dist: dist, pos: p2 });
                }
            }
            
            // 距離でソート
            distances.sort((a, b) => a.dist - b.dist);
            
            // 近い順に接続線を描く
            const numConnections = Math.min(maxConnections, distances.length);
            for (let k = 0; k < numConnections; k++) {
                const p2 = distances[k].pos;
                const dist = distances[k].dist;
                
                // 中点
                const midX = (p1.x + p2.x) / 2;
                const midY = (p1.y + p2.y) / 2;
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                
                // 距離に応じて透明度を変化
                const opacity = Math.max(0, 0.2 - dist / 600) + on * 0.15;
                ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
                ctx.lineWidth = 0.15 + gp * 0.2;
                
                // 垂直二等分線（ボロノイ境界）
                const perpLength = 12 + gp * 20;
                ctx.beginPath();
                ctx.moveTo(midX - dy * perpLength / 100, midY + dx * perpLength / 100);
                ctx.lineTo(midX + dy * perpLength / 100, midY - dx * perpLength / 100);
                ctx.stroke();
            }
        }
        
        // ボロノイセル的な多角形の描画（gpが高い時）
        if (gp > 0.5) {
            for (let i = 0; i < fragmentPositions.length; i++) {
                const p = fragmentPositions[i];
                
                // この端材を中心とした領域を描く
                const cellSegments = 8;
                const cellRadius = 15 + gp * 25;
                
                ctx.strokeStyle = `rgba(0, 0, 0, ${0.08 + gp * 0.12})`;
                ctx.lineWidth = 0.2;
                ctx.beginPath();
                
                for (let j = 0; j <= cellSegments; j++) {
                    const angle = (j / cellSegments) * Math.PI * 2;
                    const noise = perlin.get(
                        p.x * 0.01 + Math.cos(angle), 
                        p.y * 0.01 + Math.sin(angle)
                    ) * on * 8;
                    const r = cellRadius + noise;
                    const px = p.x + r * Math.cos(angle);
                    const py = p.y + r * Math.sin(angle);
                    
                    if (j === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.stroke();
            }
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === 引力場の視覚化（未来への引き寄せ） ===
    if (pullToCenter > 0.1) {
        // 中心から放射状に引力線を描く
        const numForceLines = Math.floor(8 + gp * 16);
        
        for (let i = 0; i < numForceLines; i++) {
            const angle = (i / numForceLines) * Math.PI * 2;
            const startRadius = 20;
            const endRadius = 110;
            
            // 引力の強さで透明度を変化
            ctx.strokeStyle = `rgba(0, 0, 0, ${pullToCenter * (0.15 + gp * 0.15)})`;
            ctx.lineWidth = 0.3 + pullToCenter * 0.5;
            ctx.beginPath();
            
            // 引力線を波打たせる
            const segments = 12;
            for (let j = 0; j <= segments; j++) {
                const t = j / segments;
                const r = startRadius + (endRadius - startRadius) * t;
                
                // 引力による収束の波
                const wave = Math.sin(t * Math.PI * 3 + weight * 2) * on * 5 * (1 - t);
                const finalR = r + wave;
                
                const px = center + finalR * Math.cos(angle);
                const py = center + finalR * Math.sin(angle);
                
                if (j === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.stroke();
        }
        
        // 中心への収束点（渦）
        const vortexRings = Math.floor(3 + pullToCenter * 8);
        for (let i = 0; i < vortexRings; i++) {
            const r = 5 + i * 3;
            const opacity = pullToCenter * (1 - i / vortexRings) * 0.4;
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
            ctx.lineWidth = 0.4 + pullToCenter * 0.8;
            ctx.beginPath();
            
            const segments = 24;
            for (let j = 0; j <= segments; j++) {
                const t = j / segments;
                const a = t * Math.PI * 2 + weight * 2 + i * 0.3;
                const spiralR = r * (1 + Math.sin(t * Math.PI * 2) * 0.2 * on);
                
                const px = center + spiralR * Math.cos(a);
                const py = center + spiralR * Math.sin(a);
                
                if (j === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.stroke();
        }
        
        ctx.strokeStyle = 'black';
    }
    
    // === 木屑の舞い（小さなパーティクル） ===
    const numChips = Math.floor(20 + gp * 40);
    
    for (let i = 0; i < numChips; i++) {
        const chipAngle = i * goldenAngle * 2.5;
        const chipRadius = 20 + (i / numChips) * 110;
        const chipNoise = perlin.get(i * 0.5, noiseOffset * 2) * on * 25;
        
        // 時間で漂う動き
        const drift = Math.sin(chipAngle + weight * 2) * 8 * on;
        
        // 引力場の影響
        const pullEffect = pullToCenter > 0 ? (1 - chipRadius / 130) * pullToCenter * 20 : 0;
        
        const chipX = center + (chipRadius + chipNoise + drift - pullEffect) * Math.cos(chipAngle);
        const chipY = center + (chipRadius + chipNoise + drift - pullEffect) * Math.sin(chipAngle);
        
        const chipSize = 0.5 + seededRandom() * (1 + gp * 1.5);
        
        // 小さな線分として描画
        ctx.strokeStyle = `rgba(0, 0, 0, ${0.2 + seededRandom() * 0.3})`;
        ctx.lineWidth = chipSize;
        ctx.beginPath();
        const chipLen = 1 + seededRandom() * 3;
        ctx.moveTo(chipX, chipY);
        ctx.lineTo(chipX + chipLen * Math.cos(chipAngle), chipY + chipLen * Math.sin(chipAngle));
        ctx.stroke();
    }
    
    ctx.strokeStyle = 'black'; // リセット
}
