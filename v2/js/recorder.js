// 描画の「記録」。
// 9つの描画関数は Canvas 2D の命令（moveTo, lineTo, arc, stroke …）で図柄を描く。
// ここではその命令を本物の Canvas に描く代わりに一列の記録として残し、
//   1) 画面用：記録をそのまま本物の Canvas に再生する（旧版と同じ見た目）
//   2) レーザー用：同じ記録から SVG を書き出す
// の両方に使う。画面とレーザーデータが同じ記録から出るので、食い違いが起きない。

const TAU = Math.PI * 2;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);

// ---- 色：Canvas と同じく、読めない色は無視して直前の色を保つ ----
const NAMED = { black: [0, 0, 0], white: [255, 255, 255] };
export function parseColor(str) {
    if (typeof str !== 'string') return null;
    const s = str.trim().toLowerCase();
    if (NAMED[s]) return { rgb: NAMED[s], a: 1 };
    let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
    if (m) {
        const h = m[1].length === 3 ? m[1].split('').map(c => c + c).join('') : m[1];
        return { rgb: [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), a: 1 };
    }
    m = s.match(/^rgba?\(\s*([^)]*)\)$/);
    if (m) {
        const parts = m[1].split(',').map(p => p.trim());
        if (parts.length < 3 || parts.length > 4) return null;
        const nums = parts.map(Number);
        if (parts.some(p => p === '') || nums.some(n => !Number.isFinite(n))) return null;
        const a = parts.length === 4 ? Math.min(1, Math.max(0, nums[3])) : 1;
        return { rgb: nums.slice(0, 3).map(n => Math.min(255, Math.max(0, Math.round(n)))), a };
    }
    return null;
}
const hex = (rgb) => '#' + rgb.map(n => n.toString(16).padStart(2, '0')).join('');

function defaultState() {
    return {
        lineWidth: 1, strokeStyle: 'black', fillStyle: 'black',
        lineCap: 'butt', lineJoin: 'miter', font: '10px sans-serif', textAlign: 'start',
        m: [1, 0, 0, 1, 0, 0],
    };
}

export class RecordingContext {
    constructor(width = 300, height = 300) {
        this.width = width;
        this.height = height;
        this.ops = [];
        this._s = defaultState();
        this._stack = [];
    }

    // ---- 状態（Canvas と同じ検証をして、記録にも残す） ----
    get lineWidth() { return this._s.lineWidth; }
    set lineWidth(v) { this.ops.push(['=', 'lineWidth', v]); if (isNum(v) && v > 0) this._s.lineWidth = v; }
    get strokeStyle() { return this._s.strokeStyle; }
    set strokeStyle(v) { this.ops.push(['=', 'strokeStyle', v]); if (parseColor(v)) this._s.strokeStyle = v; }
    get fillStyle() { return this._s.fillStyle; }
    set fillStyle(v) { this.ops.push(['=', 'fillStyle', v]); if (parseColor(v)) this._s.fillStyle = v; }
    get lineCap() { return this._s.lineCap; }
    set lineCap(v) { this.ops.push(['=', 'lineCap', v]); if (['butt', 'round', 'square'].includes(v)) this._s.lineCap = v; }
    get lineJoin() { return this._s.lineJoin; }
    set lineJoin(v) { this.ops.push(['=', 'lineJoin', v]); if (['miter', 'round', 'bevel'].includes(v)) this._s.lineJoin = v; }
    get font() { return this._s.font; }
    set font(v) { this.ops.push(['=', 'font', v]); this._s.font = String(v); }
    get textAlign() { return this._s.textAlign; }
    set textAlign(v) { this.ops.push(['=', 'textAlign', v]); this._s.textAlign = v; }

    save() { this.ops.push(['save']); this._stack.push({ ...this._s, m: [...this._s.m] }); }
    restore() { this.ops.push(['restore']); if (this._stack.length) this._s = this._stack.pop(); }
    translate(x, y) {
        this.ops.push(['translate', x, y]);
        if (!isNum(x) || !isNum(y)) return;
        const m = this._s.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y;
    }
    rotate(t) {
        this.ops.push(['rotate', t]);
        if (!isNum(t)) return;
        const [a, b, c, d] = this._s.m, cs = Math.cos(t), sn = Math.sin(t);
        this._s.m.splice(0, 4, a * cs + c * sn, b * cs + d * sn, c * cs - a * sn, d * cs - b * sn);
    }

    // ---- パス ----
    beginPath() { this.ops.push(['beginPath']); }
    closePath() { this.ops.push(['closePath']); }
    moveTo(x, y) { this.ops.push(['moveTo', x, y]); }
    lineTo(x, y) { this.ops.push(['lineTo', x, y]); }
    quadraticCurveTo(a, b, x, y) { this.ops.push(['quadraticCurveTo', a, b, x, y]); }
    bezierCurveTo(a, b, c, d, x, y) { this.ops.push(['bezierCurveTo', a, b, c, d, x, y]); }
    rect(x, y, w, h) { this.ops.push(['rect', x, y, w, h]); }
    arc(x, y, r, a0, a1, ccw = false) {
        // 本物の Canvas と同じく、負の半径はエラーで止まる
        if (isNum(r) && r < 0) {
            const e = new Error(`arc: negative radius ${r}`); e.name = 'IndexSizeError'; throw e;
        }
        this.ops.push(['arc', x, y, r, a0, a1, !!ccw]);
    }
    stroke() { this.ops.push(['stroke']); }
    fill() { this.ops.push(['fill']); }
    fillRect(x, y, w, h) { this.ops.push(['fillRect', x, y, w, h]); }
    strokeRect(x, y, w, h) { this.ops.push(['strokeRect', x, y, w, h]); }
    clearRect(x, y, w, h) { this.ops.push(['clearRect', x, y, w, h]); }
    fillText(t, x, y) { this.ops.push(['fillText', t, x, y]); }
    measureText(t) { return { width: String(t).length * 6 }; }
}

// 半透明の色を、同じ色の不透明に直す（読めない色はそのまま返す）。
// レーザーは透明度を見ずに同じ強さで焼くので、画面の見本も焼き上がりに合わせる（Zine 12/12）。
export function solidColor(v) {
    const c = parseColor(v);
    return c && c.a < 1 ? hex(c.rgb) : v;
}

// ---- 1) 画面：記録を本物の Canvas に再生 ----
// solid: 半透明の線・塗りを不透明で描く（焼き上がりの見本）。false で旧版どおりの見た目。
export function replay(ops, ctx, { solid = false } = {}) {
    for (const op of ops) {
        if (op[0] === '=') {
            const v = solid && (op[1] === 'strokeStyle' || op[1] === 'fillStyle') ? solidColor(op[2]) : op[2];
            ctx[op[1]] = v;
        }
        else ctx[op[0]](...op.slice(1));
    }
}

// ---- 2) レーザー：記録から SVG の要素を作る ----
// 半透明の線・塗りも不透明で書き出す（レーザーは透明度を見ずに同じ強さで焼くため。Zine 12/12）。
// stats.faint はその「元は半透明だった」数。
// Canvas の描き方（変換・現在点・円弧の向き・無効値の無視）をなぞって、
// 変換を焼き込んだ絶対座標の <path> を出す。
const f3 = (n) => {
    const r = Math.round(n * 1000) / 1000;
    return Object.is(r, -0) ? '0' : String(r);
};

export function toSvgElements(ops, width = 300, height = 300) {
    let s = defaultState();
    const stack = [];
    let path = [];        // { cmd, pts } の並び（変換済み）
    let cur = null;       // 現在点
    let start = null;     // サブパスの始点
    const els = [];
    const stats = { strokes: 0, fills: 0, texts: 0, lengthPx: 0, minWidth: Infinity, faint: 0, clipped: 0 };

    const T = (x, y) => {
        const [a, b, c, d, e, f] = s.m;
        return [a * x + c * y + e, b * x + d * y + f];
    };
    const moveTo = (p) => { path.push({ cmd: 'M', pts: [p] }); cur = p; start = p; };
    const lineTo = (p) => { if (!cur) return moveTo(p); path.push({ cmd: 'L', pts: [p], from: cur }); cur = p; };

    const pathString = () => path.map(seg => {
        if (seg.cmd === 'Z') return 'Z';
        if (seg.cmd === 'A') return seg.d;
        return seg.cmd + seg.pts.map(p => f3(p[0]) + ' ' + f3(p[1])).join(' ');
    }).join('');
    const drawable = () => path.some(seg => seg.cmd !== 'M');

    // 39mm 角（0〜width, 0〜height）の外は、レーザーソフトが面の外まで焼かないよう幾何的に切り落とす。
    // まずパスを折れ線に刻む（曲線・円弧は 0.5px 以下の刻み）。サブパスごとの点の列を返す。
    const flatten = () => {
        const subs = [];
        let pts = null, p = null, sp = null;
        const steps = (len) => Math.min(2000, Math.max(4, Math.ceil(len / 0.5)));
        for (const seg of path) {
            if (seg.cmd === 'M') { if (pts && pts.length > 1) subs.push(pts); p = sp = seg.pts[0]; pts = [p]; continue; }
            if (seg.cmd === 'Z') { if (pts && sp) { pts.push(sp); subs.push(pts); } p = sp; pts = [sp]; continue; }
            if (seg.cmd === 'L') { p = seg.pts[0]; pts.push(p); continue; }
            if (seg.cmd === 'A') {
                const n = steps(Math.abs(seg.r * seg.sweep));
                for (let i = 1; i <= n; i++) {
                    const t = seg.a0 + seg.sweep * i / n;
                    pts.push([seg.cx + seg.r * Math.cos(t), seg.cy + seg.r * Math.sin(t)]);
                }
                p = seg.end; continue;
            }
            // Q / C
            const ctrl = [p, ...seg.pts];
            let rough = 0;
            for (let i = 1; i < ctrl.length; i++) rough += Math.hypot(ctrl[i][0] - ctrl[i - 1][0], ctrl[i][1] - ctrl[i - 1][1]);
            const n = steps(rough);
            for (let i = 1; i <= n; i++) {
                const t = i / n, u = 1 - t;
                pts.push(seg.cmd === 'Q'
                    ? [0, 1].map(k => u * u * ctrl[0][k] + 2 * u * t * ctrl[1][k] + t * t * ctrl[2][k])
                    : [0, 1].map(k => u * u * u * ctrl[0][k] + 3 * u * u * t * ctrl[1][k] + 3 * u * t * t * ctrl[2][k] + t * t * t * ctrl[3][k]));
            }
            p = seg.pts[seg.pts.length - 1];
        }
        if (pts && pts.length > 1) subs.push(pts);
        return subs;
    };
    const inside = (q) => q[0] >= 0 && q[0] <= width && q[1] >= 0 && q[1] <= height;
    const lengthOf = (subs) => {
        let len = 0;
        for (const pts of subs) for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        return len;
    };
    // 線：線分ごとに四角で切り（Liang–Barsky）、続いている部分をつないで折れ線にする
    const clipSegment = (a, b) => {
        let t0 = 0, t1 = 1;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [pp, qq] of [[-dx, a[0]], [dx, width - a[0]], [-dy, a[1]], [dy, height - a[1]]]) {
            if (pp === 0) { if (qq < 0) return null; continue; }
            const r = qq / pp;
            if (pp < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
            else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
        return [t0 === 0 ? a : [a[0] + t0 * dx, a[1] + t0 * dy], t1 === 1 ? b : [a[0] + t1 * dx, a[1] + t1 * dy], t0 === 0, t1 === 1];
    };
    const clipStroke = (subs) => {
        const out = [];
        for (const pts of subs) {
            let run = null;
            for (let i = 1; i < pts.length; i++) {
                const c = clipSegment(pts[i - 1], pts[i]);
                if (!c) { if (run) out.push(run); run = null; continue; }
                const [a, b, keepsStart, keepsEnd] = c;
                if (run && keepsStart) run.push(b);
                else { if (run) out.push(run); run = [a, b]; }
                if (!keepsEnd) { out.push(run); run = null; }
            }
            if (run) out.push(run);
        }
        return out.filter(run => lengthOf([run]) > 1e-6);
    };
    // 塗り：サブパスごとの多角形を四角で切る（Sutherland–Hodgman）。向きが保たれるので nonzero の塗りも変わらない
    const clipFill = (subs) => {
        const edges = [
            [(q) => q[0] >= 0, (a, b) => [0, a[1] + (0 - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
            [(q) => q[0] <= width, (a, b) => [width, a[1] + (width - a[0]) / (b[0] - a[0]) * (b[1] - a[1])]],
            [(q) => q[1] >= 0, (a, b) => [a[0] + (0 - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), 0]],
            [(q) => q[1] <= height, (a, b) => [a[0] + (height - a[1]) / (b[1] - a[1]) * (b[0] - a[0]), height]],
        ];
        const out = [];
        for (const poly of subs) {
            let pts = poly;
            for (const [isIn, cross] of edges) {
                const res = [];
                for (let i = 0; i < pts.length; i++) {
                    const a = pts[(i + pts.length - 1) % pts.length], b = pts[i];
                    if (isIn(b)) { if (!isIn(a)) res.push(cross(a, b)); res.push(b); }
                    else if (isIn(a)) res.push(cross(a, b));
                }
                pts = res;
                if (!pts.length) break;
            }
            if (pts.length > 2) out.push(pts);
        }
        return out;
    };
    const polyString = (subs, close) => subs.map(pts => 'M' + pts.map(q => f3(q[0]) + ' ' + f3(q[1])).join('L') + (close ? 'Z' : '')).join('');

    for (const op of ops) {
        const [name, ...a] = op;
        switch (name) {
            case '=': {
                const [prop, v] = a;
                if (prop === 'lineWidth') { if (isNum(v) && v > 0) s.lineWidth = v; }
                else if (prop === 'strokeStyle' || prop === 'fillStyle') { if (parseColor(v)) s[prop] = v; }
                else s[prop] = v;
                break;
            }
            case 'save': stack.push({ ...s, m: [...s.m] }); break;
            case 'restore': if (stack.length) s = stack.pop(); break;
            case 'translate': {
                const [x, y] = a; if (!isNum(x) || !isNum(y)) break;
                const m = s.m; m[4] += m[0] * x + m[2] * y; m[5] += m[1] * x + m[3] * y; break;
            }
            case 'rotate': {
                const [t] = a; if (!isNum(t)) break;
                const [p, b, c, d] = s.m, cs = Math.cos(t), sn = Math.sin(t);
                s.m.splice(0, 4, p * cs + c * sn, b * cs + d * sn, c * cs - p * sn, d * cs - b * sn); break;
            }
            case 'beginPath': path = []; cur = null; start = null; break;
            case 'closePath': if (cur) { path.push({ cmd: 'Z' }); cur = start; } break;
            case 'moveTo': if (a.every(isNum)) moveTo(T(a[0], a[1])); break;
            case 'lineTo': if (a.every(isNum)) lineTo(T(a[0], a[1])); break;
            case 'quadraticCurveTo': {
                if (!a.every(isNum)) break;
                const c1 = T(a[0], a[1]), p = T(a[2], a[3]);
                if (!cur) moveTo(c1);
                path.push({ cmd: 'Q', pts: [c1, p] }); cur = p; break;
            }
            case 'bezierCurveTo': {
                if (!a.every(isNum)) break;
                const c1 = T(a[0], a[1]), c2 = T(a[2], a[3]), p = T(a[4], a[5]);
                if (!cur) moveTo(c1);
                path.push({ cmd: 'C', pts: [c1, c2, p] }); cur = p; break;
            }
            case 'rect': {
                const [x, y, w, h] = a; if (![x, y, w, h].every(isNum)) break;
                moveTo(T(x, y)); lineTo(T(x + w, y)); lineTo(T(x + w, y + h)); lineTo(T(x, y + h));
                path.push({ cmd: 'Z' }); cur = start; break;
            }
            case 'arc': {
                const [x, y, r0, a0, a1, ccw] = a;
                if (![x, y, r0, a0, a1].every(isNum)) break;
                const [ma, mb] = s.m;
                const rot = Math.atan2(mb, ma), scale = Math.hypot(ma, mb);
                const [cx, cy] = T(x, y), r = r0 * scale;
                let sweep;
                if (!ccw && a1 - a0 >= TAU) sweep = TAU;
                else if (ccw && a0 - a1 >= TAU) sweep = -TAU;
                else if (!ccw) { sweep = (a1 - a0) % TAU; if (sweep < 0) sweep += TAU; }
                else { sweep = -((a0 - a1) % TAU); if (sweep > 0) sweep -= TAU; }
                const s0 = a0 + rot;
                const p0 = [cx + r * Math.cos(s0), cy + r * Math.sin(s0)];
                if (cur) lineTo(p0); else moveTo(p0);
                if (r === 0 || sweep === 0) break;
                const end = [cx + r * Math.cos(s0 + sweep), cy + r * Math.sin(s0 + sweep)];
                let d;
                if (Math.abs(sweep) >= TAU - 1e-9) {
                    const mid = [cx + r * Math.cos(s0 + sweep / 2), cy + r * Math.sin(s0 + sweep / 2)];
                    const sf = sweep > 0 ? 1 : 0;
                    d = `A${f3(r)} ${f3(r)} 0 0 ${sf} ${f3(mid[0])} ${f3(mid[1])}A${f3(r)} ${f3(r)} 0 0 ${sf} ${f3(end[0])} ${f3(end[1])}`;
                } else {
                    d = `A${f3(r)} ${f3(r)} 0 ${Math.abs(sweep) > Math.PI ? 1 : 0} ${sweep > 0 ? 1 : 0} ${f3(end[0])} ${f3(end[1])}`;
                }
                path.push({ cmd: 'A', d, cx, cy, r, a0: s0, sweep, end });
                cur = end; break;
            }
            case 'stroke': {
                if (!drawable()) break;
                const c = parseColor(s.strokeStyle);
                const subs = flatten();
                let d = pathString(), kept = subs;
                if (!subs.every(pts => pts.every(inside))) {
                    // 39mm 角の外を切り落とす
                    kept = clipStroke(subs);
                    stats.clipped++;
                    if (!kept.length) break;
                    d = polyString(kept, false);
                }
                stats.strokes++; stats.lengthPx += lengthOf(kept); stats.minWidth = Math.min(stats.minWidth, s.lineWidth);
                if (c.a < 1) stats.faint++;
                els.push(`<path d="${d}" fill="none" stroke="${hex(c.rgb)}" stroke-width="${f3(s.lineWidth)}" stroke-linecap="${s.lineCap}" stroke-linejoin="${s.lineJoin}"/>`);
                break;
            }
            case 'fill': {
                if (!drawable()) break;
                const c = parseColor(s.fillStyle);
                const subs = flatten();
                let d = pathString();
                if (!subs.every(pts => pts.every(inside))) {
                    const kept = clipFill(subs);
                    stats.clipped++;
                    if (!kept.length) break;
                    d = polyString(kept, true);
                }
                stats.fills++;
                if (c.a < 1) stats.faint++;
                els.push(`<path d="${d}" fill="${hex(c.rgb)}" stroke="none"/>`);
                break;
            }
            case 'fillRect': {
                const [x, y, w, h] = a; if (![x, y, w, h].every(isNum)) break;
                const c = parseColor(s.fillStyle);
                // 白い背景の塗りはレーザーデータに入れない（旧版の SVG にも無い）
                if (c.rgb.every(v => v === 255)) break;
                const pts = [T(x, y), T(x + w, y), T(x + w, y + h), T(x, y + h)];
                let kept = [pts];
                if (!pts.every(inside)) { kept = clipFill([pts]); stats.clipped++; if (!kept.length) break; }
                stats.fills++;
                if (c.a < 1) stats.faint++;
                els.push(`<path d="${polyString(kept, true)}" fill="${hex(c.rgb)}" stroke="none"/>`);
                break;
            }
            case 'strokeRect': case 'clearRect': break;
            case 'fillText': {
                const [text, x, y] = a; if (!isNum(x) || !isNum(y)) break;
                const c = parseColor(s.fillStyle);
                const fm = String(s.font).match(/(\d+(?:\.\d+)?)px\s+(.*)$/);
                const size = fm ? fm[1] : '10', family = fm ? fm[2] : 'sans-serif';
                const [m0, m1, m2, m3, m4, m5] = s.m;
                if (!inside(T(x, y))) { stats.clipped++; break; }  // 起点が面の外の文字は入れない
                const esc = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
                stats.texts++;
                els.push(`<text x="${f3(x)}" y="${f3(y)}" font-family="${family.replace(/"/g, "'")}" font-size="${size}" fill="${hex(c.rgb)}" transform="matrix(${[m0, m1, m2, m3, m4, m5].map(f3).join(' ')})">${esc}</text>`);
                break;
            }
        }
    }
    return { els, stats };
}
