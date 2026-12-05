// 図柄づくりの土台：シード付き乱数・Perlinノイズ・つまみの値。
// 旧版 index.html の同じ処理を、そのまま取り出している（数値と順序は変えていない）。

// つまみの値（UIの生の整数値）。resetRandomForStage が使う。
export const params = { growthPower: 70, organicNature: 60, timeFlow: 0 };

// ---- シード付き疑似乱数生成器（Mulberry32） ----
let randomState = 12345;

export function setSeed(seed) {
    randomState = seed;
}

export function seededRandom() {
    randomState |= 0;
    randomState = randomState + 0x6D2B79F5 | 0;
    let t = Math.imul(randomState ^ randomState >>> 15, 1 | randomState);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
}

// 描画開始時にシードをリセット（ステージ番号とつまみが同じなら同じ図柄）
export function resetRandomForStage(stageNumber) {
    const seed = stageNumber * 10000 + params.growthPower * 100 + params.organicNature + Math.floor(params.timeFlow + 100);
    setSeed(seed);
}

// ---- Perlinノイズ（決定論的） ----
export class PerlinNoise {
    constructor() {
        this.gradients = {};
        this.memory = {};
    }
    
    // 座標から決定論的にグラディエントを生成（seededRandomを使わない）
    // これにより、呼び出し順序に依存しない一貫した結果が得られる
    rand_vect_deterministic(vx, vy) {
        // 座標からハッシュ値を生成
        const hash = this.hash2D(vx, vy);
        const theta = hash * 2 * Math.PI;
        return {x: Math.cos(theta), y: Math.sin(theta)};
    }
    
    // 2D座標から0-1の範囲のハッシュ値を生成
    hash2D(x, y) {
        // シンプルなハッシュ関数（決定論的）
        let h = x * 374761393 + y * 668265263;
        h = (h ^ (h >> 13)) * 1274126177;
        h = h ^ (h >> 16);
        return (h >>> 0) / 4294967296;
    }
    
    dot_prod_grid(x, y, vx, vy) {
        let g_vect;
        let d_vect = {x: x - vx, y: y - vy};
        let grid_key = `${vx},${vy}`;
        
        if (this.gradients[grid_key]) {
            g_vect = this.gradients[grid_key];
        } else {
            // 決定論的なグラディエント生成
            g_vect = this.rand_vect_deterministic(vx, vy);
            this.gradients[grid_key] = g_vect;
        }
        
        return d_vect.x * g_vect.x + d_vect.y * g_vect.y;
    }
    
    smootherstep(x) {
        return 6*x**5 - 15*x**4 + 10*x**3;
    }
    
    interp(x, a, b) {
        return a + this.smootherstep(x) * (b-a);
    }
    
    get(x, y) {
        let mem_key = `${x},${y}`;
        if (this.memory[mem_key]) {
            return this.memory[mem_key];
        }
        
        let xf = Math.floor(x);
        let yf = Math.floor(y);
        
        let tl = this.dot_prod_grid(x, y, xf, yf);
        let tr = this.dot_prod_grid(x, y, xf+1, yf);
        let bl = this.dot_prod_grid(x, y, xf, yf+1);
        let br = this.dot_prod_grid(x, y, xf+1, yf+1);
        
        let xt = this.interp(x-xf, tl, tr);
        let xb = this.interp(x-xf, bl, br);
        let v = this.interp(y-yf, xt, xb);
        
        this.memory[mem_key] = v;
        return v;
    }
}

// 描画関数が参照する共有状態（ES modules のライブバインディングで最新値が見える）
export let perlin = new PerlinNoise();
export let noiseOffset = 0;

// 1回の描画（9枚 or SVG 1枚）の前に必ず呼ぶ。旧版 generateAllPatterns / generateSVG の冒頭と同じ。
export function resetNoise() {
    perlin = new PerlinNoise();
    setSeed(42);
    noiseOffset = seededRandom() * 10000;
}
