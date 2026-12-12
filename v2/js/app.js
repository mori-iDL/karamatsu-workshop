// 画面の動き（つまみ・作風・選択・提出・カード保存）。
// 「旧版から移したもの」の関数は、旧版 index.html から中身を変えずに移している。
import { stageNames, stageScenes, stageMagicTags, stageMagicDesc } from './stories.js';
import { recordStage, paint, buildSvg, svgFilename } from './render.js';

let growthPower = 70;
let organicNature = 60;
let timeFlow = 0;
let selectedStage = null;
let savedState = null;

// 最後に画面に描いた記録（ステージごと）。SVG はここから作るので、画面と必ず同じ図柄になる。
const lastRender = {};

const presets = {
    soft: { growth: 40, organic: 30, time: -30, name: 'やわらかい' },
    dynamic: { growth: 90, organic: 80, time: 50, name: 'ダイナミック' },
    balance: { growth: 70, organic: 60, time: 0, name: 'バランス' }
};

// ========================================
// 描画（新版）
// ========================================
function currentParams() {
    return { growthPower, organicNature, timeFlow };
}

function generateAllPatterns() {
    const p = currentParams();
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    for (let stage = 1; stage <= 9; stage++) {
        const { ops } = recordStage(stage, p);
        lastRender[stage] = { ops, key: JSON.stringify(p) };
        paint(document.getElementById(`canvas-${stage}`), ops, { dpr });
    }
    updateLaserCheck();
}

function regenerateAll() {
    generateAllPatterns();
}

function opsForSelected() {
    const p = currentParams();
    const r = lastRender[selectedStage];
    if (r && r.key === JSON.stringify(p)) return r.ops;
    return recordStage(selectedStage, p).ops;
}

// レーザー用データの点検（スタッフ向け）
function updateLaserCheck() {
    const box = document.getElementById('laser-check');
    if (!box) return;
    if (!selectedStage) { box.hidden = true; return; }
    const { check } = buildSvg(opsForSelected());
    const items = [];
    items.push(['ok', `線 ${check.lines.toLocaleString()} 本・総延長 約 ${(check.lengthMm / 1000).toFixed(1)} m`]);
    if (check.clipped) items.push(['note', `39mm角の外にかかる ${check.clipped} 本は、外の部分を切り落としています（画面で見える形と同じです）`]);
    else items.push(['ok', '39mm角の中に収まっています']);
    if (check.faint) items.push(['note', `元は半透明の線・点 ${check.faint} 個を、レーザーの焼き上がりに合わせて不透明で描いています（画面・SVGとも）`]);
    if (check.texts) items.push(['warn', '文字（∞）が入っています（レーザーソフトによっては文字のアウトライン化が要ります）']);
    box.innerHTML = '<details><summary>レーザー用データの点検（スタッフ向け）</summary><ul>' +
        items.map(([c, t]) => `<li class="${c}">${t}</li>`).join('') + '</ul></details>';
    box.hidden = false;
}

// SVGダウンロード（新版：画面と同じ記録から書き出す。canvas2svg は使わない）
function downloadSVG() {
    try {
        if (!selectedStage) {
            alert('ステージを選択してください');
            return;
        }
        const { svg } = buildSvg(opsForSelected());
        const filename = svgFilename(selectedStage, currentParams());
        const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        alert(`✅ SVGファイルをダウンロードしました！\n\nファイル名: ${filename}`);
    } catch (error) {
        console.error('ダウンロードエラー:', error);
        alert(`❌ ダウンロードエラー: ${error.message}`);
    }
}

// ========================================
// 旧版から移したもの
// ========================================
function applyPreset(presetName) {
    const preset = presets[presetName];
    if (!preset) return;
    
    // 現在の状態を保存（比較用）
    saveForCompare();
    
    // プリセット値を適用
    growthPower = preset.growth;
    organicNature = preset.organic;
    timeFlow = preset.time;
    
    // UIを更新
    document.getElementById('growth-power').value = growthPower;
    document.getElementById('organic-nature').value = organicNature;
    document.getElementById('time-flow').value = timeFlow;
    
    document.getElementById('growth-value').textContent = growthPower + '%';
    document.getElementById('organic-value').textContent = organicNature + '%';
    document.getElementById('time-value').textContent = timeFlow;
    
    // プリセットボタンのアクティブ状態を更新
    document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('preset-' + presetName)?.classList.add('active');
    
    // 再描画
    generateAllPatterns();
    updateParamDisplay();
    
    // 比較を表示
    showCompare();
}

function applyRandom() {
    // 現在の状態を保存（比較用）
    saveForCompare();
    
    // ランダム値を生成
    growthPower = Math.floor(Math.random() * 100);
    organicNature = Math.floor(Math.random() * 100);
    timeFlow = Math.floor(Math.random() * 201) - 100; // -100 to 100
    
    // UIを更新
    document.getElementById('growth-power').value = growthPower;
    document.getElementById('organic-nature').value = organicNature;
    document.getElementById('time-flow').value = timeFlow;
    
    document.getElementById('growth-value').textContent = growthPower + '%';
    document.getElementById('organic-value').textContent = organicNature + '%';
    document.getElementById('time-value').textContent = timeFlow;
    
    // プリセットボタンのアクティブ状態をクリア
    document.querySelectorAll('.preset-btn').forEach(btn => btn.classList.remove('active'));
    
    // 再描画
    generateAllPatterns();
    updateParamDisplay();
    
    // 比較を表示
    showCompare();
}

function toggleTooltip(tooltipId) {
    const tooltip = document.getElementById(tooltipId);
    const isShowing = tooltip.classList.contains('show');
    
    // 全てのツールチップを閉じる
    document.querySelectorAll('.tooltip').forEach(t => t.classList.remove('show'));
    
    // クリックしたツールチップをトグル
    if (!isShowing) {
        tooltip.classList.add('show');
    }
}

function saveForCompare() {
    if (!selectedStage) return;
    
    savedState = {
        growth: growthPower,
        organic: organicNature,
        time: timeFlow,
        stage: selectedStage
    };
    
    // ビフォーキャンバスに現在の状態を描画
    const beforeCanvas = document.getElementById('compare-before');
    const sourceCanvas = document.getElementById(`canvas-${selectedStage}`);
    if (beforeCanvas && sourceCanvas) {
        const ctx = beforeCanvas.getContext('2d');
        ctx.clearRect(0, 0, 150, 150);
        ctx.drawImage(sourceCanvas, 0, 0, 150, 150);
    }
}

function showCompare() {
    if (!savedState || !selectedStage) return;
    
    const compareSection = document.getElementById('compare-section');
    compareSection.style.display = 'block';
    
    // アフターキャンバスに現在の状態を描画
    const afterCanvas = document.getElementById('compare-after');
    const sourceCanvas = document.getElementById(`canvas-${selectedStage}`);
    if (afterCanvas && sourceCanvas) {
        const ctx = afterCanvas.getContext('2d');
        ctx.clearRect(0, 0, 150, 150);
        ctx.drawImage(sourceCanvas, 0, 0, 150, 150);
    }
}

function hideCompare() {
    document.getElementById('compare-section').style.display = 'none';
}

function saveCurrentState() {
    saveForCompare();
    alert('✓ 現在の状態を記録しました');
}

function downloadImage() {
    const outputCanvas = document.createElement('canvas');
    outputCanvas.width = 900;
    outputCanvas.height = 900;
    const outCtx = outputCanvas.getContext('2d');
    
    outCtx.fillStyle = 'white';
    outCtx.fillRect(0, 0, 900, 900);
    
    for (let i = 0; i < 9; i++) {
        const canvas = document.getElementById(`canvas-${i + 1}`);
        const col = i % 3;
        const row = Math.floor(i / 3);
        outCtx.drawImage(canvas, col * 300, row * 300, 300, 300);
    }
    
    outputCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        if (/iPhone|iPad|iPod/i.test(navigator.userAgent) ||
            (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1) ||
            /Line\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent)) {
            showCardOverlay(url);
            return;
        }
        a.download = `karamatsu-cycle-${Date.now()}.png`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    });
}

function downloadCardImage() {
    if (!selectedStage) {
        alert('ステージを選択してください');
        return;
    }
    
    const stage = selectedStage;
    const cardWidth = 600;
    const cardHeight = 1200; // 完全な魔法説明のため高さを増やす
    const padding = 30;
    const imageSize = 360; // コンパクトに
    
    // カード用キャンバスを作成
    const cardCanvas = document.createElement('canvas');
    cardCanvas.width = cardWidth;
    cardCanvas.height = cardHeight;
    const ctx = cardCanvas.getContext('2d');
    
    // 背景グラデーション（高級感のある和紙風）
    const gradient = ctx.createLinearGradient(0, 0, 0, cardHeight);
    gradient.addColorStop(0, '#f8f6f0');
    gradient.addColorStop(0.5, '#f5f3ed');
    gradient.addColorStop(1, '#ebe8e0');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, cardWidth, cardHeight);
    
    // 枠線（墨色）
    ctx.strokeStyle = '#2c3e50';
    ctx.lineWidth = 3;
    ctx.strokeRect(15, 15, cardWidth - 30, cardHeight - 30);
    
    // 内側の細い枠線
    ctx.strokeStyle = '#7f8c8d';
    ctx.lineWidth = 1;
    ctx.strokeRect(25, 25, cardWidth - 50, cardHeight - 50);
    
    // 図柄を配置（中央上部）
    const sourceCanvas = document.getElementById(`canvas-${stage}`);
    const imageX = (cardWidth - imageSize) / 2;
    const imageY = padding + 15;
    
    // 図柄の枠
    ctx.strokeStyle = '#34495e';
    ctx.lineWidth = 2;
    ctx.strokeRect(imageX - 5, imageY - 5, imageSize + 10, imageSize + 10);
    
    // 図柄を描画
    ctx.drawImage(sourceCanvas, imageX, imageY, imageSize, imageSize);
    
    // タイトル
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 26px "Hiragino Mincho ProN", "Yu Mincho", serif';
    ctx.textAlign = 'center';
    ctx.fillText(stageNames[stage], cardWidth / 2, imageY + imageSize + 40);
    
    // サブタイトル（英語）
    const englishTitles = [
        '', 'Seed', 'Sprout', 'Sapling', 'Growth', 
        'Timber', 'Processing', 'Scrap', 'Regeneration', 'Future'
    ];
    ctx.font = '14px "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle = '#7f8c8d';
    ctx.fillText(`Stage ${stage}: ${englishTitles[stage]}`, cardWidth / 2, imageY + imageSize + 60);
    
    // === 物語の情景 ===
    ctx.strokeStyle = '#bdc3c7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding + 20, imageY + imageSize + 78);
    ctx.lineTo(cardWidth - padding - 20, imageY + imageSize + 78);
    ctx.stroke();
    
    // 物語の情景ラベル
    let textY = imageY + imageSize + 98;
    ctx.fillStyle = '#5d6d7e';
    ctx.font = 'bold 12px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('【物語の情景】', padding + 10, textY);
    
    // 物語の情景テキスト（自動改行）
    textY += 20;
    ctx.fillStyle = '#34495e';
    ctx.font = '13px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    
    const scene = stageScenes[stage];
    const maxWidth = cardWidth - padding * 2 - 20;
    const lineHeight = 20;
    
    // テキストを行に分割（物語の情景）
    let line = '';
    for (let i = 0; i < scene.length; i++) {
        const testLine = line + scene[i];
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
            ctx.fillText(line, padding + 10, textY);
            line = scene[i];
            textY += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, padding + 10, textY);
    
    // === 使われている魔法 ===
    textY += lineHeight + 15;
    ctx.strokeStyle = '#d4af37'; // 金色の区切り線
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padding + 20, textY);
    ctx.lineTo(cardWidth - padding - 20, textY);
    ctx.stroke();
    
    // 魔法ラベル
    textY += 20;
    ctx.fillStyle = '#8b6914';
    ctx.font = 'bold 12px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('🔮 使われている魔法', padding + 10, textY);
    
    // 魔法タグ
    textY += 18;
    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 12px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(stageMagicTags[stage], padding + 10, textY);
    
    // 魔法の説明
    textY += 22;
    ctx.fillStyle = '#5d6d7e';
    ctx.font = '12px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    
    const magicDesc = stageMagicDesc[stage];
    line = '';
    for (let i = 0; i < magicDesc.length; i++) {
        const testLine = line + magicDesc[i];
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && line !== '') {
            ctx.fillText(line, padding + 10, textY);
            line = magicDesc[i];
            textY += lineHeight;
        } else {
            line = testLine;
        }
    }
    ctx.fillText(line, padding + 10, textY);
    
    // === パラメータ情報 ===
    textY += lineHeight + 10;
    ctx.strokeStyle = '#bdc3c7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding + 20, textY);
    ctx.lineTo(cardWidth - padding - 20, textY);
    ctx.stroke();
    
    textY += 16;
    ctx.font = '11px "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle = '#95a5a6';
    ctx.textAlign = 'center';
    ctx.fillText(`Growth: ${growthPower}%  |  Organic: ${organicNature}%  |  Time: ${timeFlow}`, cardWidth / 2, textY);
    
    // === フッター（コンテンツに続く位置） ===
    textY += 30;
    ctx.font = '11px "Helvetica Neue", Arial, sans-serif';
    ctx.fillStyle = '#bdc3c7';
    ctx.fillText('森が育む、いのちの循環 — い･ろ･は･すが生まれる岩手の森', cardWidth / 2, textY);
    
    textY += 14;
    ctx.font = '10px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('Karamatsu Lifecycle Interactive Designer', cardWidth / 2, textY);
    
    textY += 14;
    ctx.font = '10px "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
    ctx.fillStyle = '#95a5a6';
    ctx.fillText('© ima Design Lab｜松森木工所', cardWidth / 2, textY);
    
    // カードの実際の高さを計算し、キャンバスをリサイズ
    const actualCardHeight = textY + 40; // 下余白（1行分追加）
    
    // 新しいキャンバスを作成して適切なサイズで再描画
    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = cardWidth;
    finalCanvas.height = actualCardHeight;
    const finalCtx = finalCanvas.getContext('2d');
    
    // 背景を再描画
    const finalGradient = finalCtx.createLinearGradient(0, 0, 0, actualCardHeight);
    finalGradient.addColorStop(0, '#f8f6f0');
    finalGradient.addColorStop(0.5, '#f5f3ed');
    finalGradient.addColorStop(1, '#ebe8e0');
    finalCtx.fillStyle = finalGradient;
    finalCtx.fillRect(0, 0, cardWidth, actualCardHeight);
    
    // 元のキャンバスの内容をコピー
    finalCtx.drawImage(cardCanvas, 0, 0);
    
    // 枠線を再描画（新しい高さに合わせて）
    finalCtx.strokeStyle = '#2c3e50';
    finalCtx.lineWidth = 3;
    finalCtx.strokeRect(15, 15, cardWidth - 30, actualCardHeight - 30);
    finalCtx.strokeStyle = '#7f8c8d';
    finalCtx.lineWidth = 1;
    finalCtx.strokeRect(25, 25, cardWidth - 50, actualCardHeight - 50);
    
    // 最終キャンバスを使用
    const outputCanvas = finalCanvas;
    
    // 画像として保存（動的サイズのキャンバスを使用）
    outputCanvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        // iPhone・iPad（iPadOS は Mac と名乗る）や、アプリ内ブラウザでは download が効かないことがあるので、
        // ページの中に画像を大きく出して「長押しで保存」してもらう（新しいタブもポップアップも使わない）。
        const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
            (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
        const inApp = /Line\/|FBAN|FBAV|Instagram/i.test(navigator.userAgent);
        if (isIOS || inApp) {
            showCardOverlay(url);
            return;
        }
        const a = document.createElement('a');
        a.href = url;
        a.download = `karamatsu_stage${stage}_card.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 10000);
    }, 'image/png');
}

// スマホ用：カード画像をページの中に出し、長押しで保存してもらう
function showCardOverlay(url) {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:1000;background:rgba(0,0,0,0.85);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;overflow:auto;padding:16px;';
    const note = document.createElement('p');
    note.textContent = '画像を長押しして「写真に保存」をえらんでね';
    note.style.cssText = 'color:#fff;font-size:16px;font-weight:600;margin:8px 0 12px;text-align:center;';
    const img = document.createElement('img');
    img.src = url;
    img.alt = 'カード画像';
    img.style.cssText = 'max-width:100%;height:auto;border-radius:8px;-webkit-touch-callout:default;';
    const close = document.createElement('button');
    close.textContent = '✕ とじる';
    close.style.cssText = 'margin:16px 0;padding:10px 24px;font-size:16px;border:none;border-radius:20px;background:#fff;color:#2c3e50;';
    close.addEventListener('click', () => { overlay.remove(); URL.revokeObjectURL(url); });
    overlay.append(note, img, close);
    document.body.appendChild(overlay);
}

function updateParamDisplay() {
    document.getElementById('param-gp-display').textContent = growthPower;
    document.getElementById('param-on-display').textContent = organicNature;
    document.getElementById('param-tf-display').textContent = timeFlow;
}

function selectStage(stageNumber) {
    selectedStage = stageNumber;
    
    // 全てのcanvasのハイライトを解除
    for (let i = 1; i <= 9; i++) {
        const canvas = document.getElementById(`canvas-${i}`);
        const cell = canvas.parentElement;
        cell.classList.remove('selected');
    }
    
    // 選択されたcanvasをハイライト（新しいクラスを使用）
    const selectedCanvas = document.getElementById(`canvas-${stageNumber}`);
    const selectedCell = selectedCanvas.parentElement;
    selectedCell.classList.add('selected');
    
    // 選択中のステージ名を更新
    document.getElementById('selected-stage-name').textContent = stageNames[stageNumber];
    
    // ダウンロードボタンを有効化
    document.getElementById('svg-download-btn').disabled = false;
    
    // 比較用に現在の状態を保存
    saveForCompare();

    // v2: レーザー用データの点検を表示
    updateLaserCheck();
}

function setupStageSelection() {
    for (let stage = 1; stage <= 9; stage++) {
        const canvas = document.getElementById(`canvas-${stage}`);
        canvas.style.cursor = 'pointer';
        canvas.addEventListener('click', () => selectStage(stage));
    }
}

function openGoogleForms() {
    // ステージが選択されていない場合は警告
    if (!selectedStage) {
        alert('⚠️ まずステージを選択してください！\n\n9つの図柄から1つをタップして選んでください。');
        return;
    }
    
    // Google Forms のベースURL
    const baseURL = 'https://docs.google.com/forms/d/e/1FAIpQLSculJGoaf-RFp6xwAu9f0uO5ZA-iI2UnG5Vh2TJ_4erQs0e5A/viewform';
    
    // ステージ名（Google Formsのドロップダウンに合わせる）
    const stageName = stageNames[selectedStage];
    
    // URLパラメータを構築
    const params = new URLSearchParams({
        'usp': 'pp_url',
        'entry.1770126510': stageName,           // ステージ番号
        'entry.494646067': growthPower,          // 成長の力強さ
        'entry.268095774': organicNature,        // 有機的な自然性
        'entry.939822168': timeFlow              // 時間の流れ
    });
    
    // 完全なURLを生成
    const formsURL = `${baseURL}?${params.toString()}`;
    
    // 新しいタブでFormsを開く
    window.open(formsURL, '_blank');
}

// ========================================
// つまみ（連続で動かしている間は描画を少し待つ）
// ========================================
let renderTimeout = null;
function scheduleRender() {
    if (renderTimeout) clearTimeout(renderTimeout);
    renderTimeout = setTimeout(() => {
        renderTimeout = null;
        requestAnimationFrame(() => {
            try { generateAllPatterns(); } catch (error) { console.error('描画エラー:', error); }
        });
    }, 50);
}

function updateSliderValue(valueId, value, suffix = '') {
    document.getElementById(valueId).textContent = value + suffix;
    updateParamDisplay();
    scheduleRender();
}

document.getElementById('growth-power').addEventListener('input', (e) => {
    growthPower = parseInt(e.target.value);
    updateSliderValue('growth-value', growthPower, '%');
});
document.getElementById('organic-nature').addEventListener('input', (e) => {
    organicNature = parseInt(e.target.value);
    updateSliderValue('organic-value', organicNature, '%');
});
document.getElementById('time-flow').addEventListener('input', (e) => {
    timeFlow = parseInt(e.target.value);
    updateSliderValue('time-value', timeFlow, '');
});

// 他の場所をクリックしたらツールチップを閉じる
document.addEventListener('click', function(e) {
    if (!e.target.classList.contains('param-help')) {
        document.querySelectorAll('.tooltip').forEach(t => t.classList.remove('show'));
    }
});

// HTML の onclick から呼ぶもの
Object.assign(window, {
    applyPreset, applyRandom, toggleTooltip, saveCurrentState, hideCompare,
    regenerateAll, downloadImage, downloadCardImage, downloadSVG, openGoogleForms,
});

// 初期化（module は読み込み後に動くので、そのまま描く）
// レーザー用SVGとフォーム提出の欄は、今年は先生が先に刻印するのでスタッフだけに出す（URLの末尾に ?staff）。
if (new URLSearchParams(location.search).has('staff')) {
    document.getElementById('staff-section').hidden = false;
}
generateAllPatterns();
setupStageSelection();
updateParamDisplay();
