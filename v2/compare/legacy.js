// 自動生成: tools/build-legacy.mjs が旧版 index.html の描画部分をそのまま包んだもの（見比べ専用）。
window.createLegacy = function () {
    var document = {
        getElementById: function () { return { addEventListener: function () {}, value: 0, textContent: '', classList: { add: function () {}, remove: function () {} }, style: {} }; },
        querySelectorAll: function () { return []; },
        addEventListener: function () {}
    };
        let growthPower = 70;
        let organicNature = 60;
        let timeFlow = 0;
        let noiseOffset = Math.random() * 10000;
        
        // 選択されたステージを管理
        let selectedStage = null;
        
        // ========================================
        // シード付き疑似乱数生成器（Mulberry32）
        // Canvas表示とSVG生成で同じ乱数列を再現するため
        // ========================================
        let currentSeed = 12345;
        let randomState = currentSeed;
        
        function setSeed(seed) {
            randomState = seed;
        }
        
        function seededRandom() {
            randomState |= 0;
            randomState = randomState + 0x6D2B79F5 | 0;
            let t = Math.imul(randomState ^ randomState >>> 15, 1 | randomState);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        }
        
        // 描画開始時にシードをリセットするための関数
        function resetRandomForStage(stageNumber) {
            // ステージ番号とパラメータからシードを生成（同じパラメータなら同じ結果）
            const seed = stageNumber * 10000 + growthPower * 100 + organicNature + Math.floor(timeFlow + 100);
            setSeed(seed);
        }
        
        // ビフォーアフター比較用の状態保存
        let savedState = null;
        
        // ========================================
        // プリセット機能
        // ========================================
        const presets = {
            soft: { growth: 40, organic: 30, time: -30, name: 'やわらかい' },
            dynamic: { growth: 90, organic: 80, time: 50, name: 'ダイナミック' },
            balance: { growth: 70, organic: 60, time: 0, name: 'バランス' }
        };
        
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
        
        // ========================================
        // ランダム生成機能
        // ========================================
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
        
        // ========================================
        // ツールチップ機能
        // ========================================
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
        
        // 他の場所をクリックしたらツールチップを閉じる
        document.addEventListener('click', function(e) {
            if (!e.target.classList.contains('param-help')) {
                document.querySelectorAll('.tooltip').forEach(t => t.classList.remove('show'));
            }
        });
        
        // ========================================
        // ビフォーアフター比較機能
        // ========================================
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
        const stageNames = [
            '',
            '1. 種 - 雪に眠る',
            '2. 芽 - 光へ突破',
            '3. 若木 - 風に揺れる',
            '4. 成長 - 年輪の記憶',
            '5. 木材 - 伐採の瞬間',
            '6. 加工 - デジタルと手',
            '7. 端材 - 残された記憶',
            '8. 再生 - 集う断片',
            '9. 未来 - 無限の循環'
        ];
        
        // 各ステージのアルゴリズム解説
        const stageAlgorithms = [
            '', // index 0 is empty
            'Phyllotaxis (葉序): 黄金角137.5°を用いた螺旋配置',
            'L-system & Perlin Noise: フラクタル成長と有機的揺らぎ',
            'Perlin Noise Field: 風のベクトル場と流体シミュレーション',
            'Concentric Noise: 時間軸方向の同心円ノイズ生成',
            'Random Walk & Parametric Curve: 確率的な歩行と数式曲線',
            'Grid System & Wave Function: 規則的グリッドと正弦波合成',
            'Voronoi Diagram: 空間分割アルゴリズムによる断片化',
            'Fractal Network: 再帰的な分岐構造によるネットワーク',
            'Logarithmic Spiral: 対数螺旋と粒子系シミュレーション'
        ];
        
        // 各ステージの物語の情景（完全版・ワークショップ解説資料より）
        const stageScenes = [
            '', // index 0 is empty
            // Stage 1: 種子
            '盛岡の冬の夜空の下、雪に覆われた大地で、唐松の種子が静かに未来を待つ。凍てつく土の中に、すべての可能性が凝縮されている。',
            // Stage 2: 芽
            '地中の暗闇から、光を求めて突き抜ける爆発的なエネルギー。根は複雑に絡み合いながら土壌を保持し、芽は重力に逆らって上昇する。生命の意志がそこにある。',
            // Stage 3: 若木
            '北上盆地を吹き抜ける風が、若木の枝を揺らし、森全体が呼吸する。目には見えないが、確かに存在する力—それを感じる能力を、私たちは持っている。',
            // Stage 4: 成長
            '春夏秋冬、80年分の気候が樹皮に刻まれていく。豊作の年は太く、冷害の年は細く—木は気候を記憶する生きた記録装置だ。',
            // Stage 5: 木材
            '伐採。それは死ではなく、森の生命から、人の暮らしを支える素材（マテリアル）への「役割の変容」です。エネルギーは失われず、形を変えて受け継がれる—これは役割のバトンタッチなのです。',
            // Stage 6: 加工
            '職人の手で、家具や道具に生まれ変わる。CNCルーターの精密な軌跡と、手鉋の温かな揺らぎ。グリッドシステム vs ランダムウォーク—デジタルの完璧さと、手仕事の不完全な美しさが共存する。',
            // Stage 7: 端材
            '家具にならなかった小さな木片たち。しかしそこにも年輪は宿り、80年の記憶が刻まれている。捨てられるのではなく、新たな価値として再構成されるのを待っている。',
            // Stage 8: 再生
            '端材から養分が流れ、土へ還り、新しい種子が生まれる準備が整う。終わりは始まり。死は新しい生命の母。ここに「循環」の本質がある。',
            // Stage 9: 未来
            '種子が宇宙へ、銀河へ。螺旋を描きながら広がる無限の可能性。オウムガイの殻、銀河の腕、台風の渦—すべてが同じ形。ミクロとマクロ、過去と未来が一つにつながる。'
        ];
        
        // 各ステージの魔法タグ（ワークショップ解説資料より）
        const stageMagicTags = [
            '', // index 0 is empty
            '黄金角137.5° | フィボナッチ | DNA螺旋 | フラクタル',
            'L-system | Perlinノイズ | ベジェ曲線',
            'Perlinノイズフロー | パーティクル',
            'フーリエ級数 | 同心円波動 | 周期関数',
            'エネルギーフロー | 幾何学グリッド | フーリエ級数',
            'ボロノイ図 | Delaunay三角形 | CNCツールパス',
            '重力シミュレーション | 黄金角螺旋 | ベジェ曲線',
            '養分フロー | 菌糸ネットワーク | L-system',
            '対数螺旋 | 黄金比φ | 自己相似形'
        ];
        
        // 各ステージの魔法の説明（完全版・ワークショップ解説資料より）
        const stageMagicDesc = [
            '', // index 0 is empty
            // Stage 1: 種子
            '自然界で最も効率的な配置パターンである黄金角（137.5°）—ヒマワリの種が美しく並ぶように、限られた空間で最大限の構造を実現するルール。それは38億年の生命進化が見つけた最適解です。黄金比φ（1.618…）は、宇宙の美の法則そのものです。フラクタル（再帰的な自己相似形）により、無限の複雑さを単純なルールから生成します。',
            // Stage 2: 芽
            'L-system（リンデンマイヤーシステム）は、植物の成長をシミュレートする文法。「F → F[+F][-F]」のような単純なルールの再帰的な繰り返しから、木の枝や血管のような複雑な構造を生み出します。これは「創発」—部分の総和を超えた全体が現れる瞬間です。Perlinノイズは、ランダムでありながら連続的で自然な揺らぎを実現する数学的手法。',
            // Stage 3: 若木
            'ケン・パーリンが発明したノイズ関数は、ランダムでありながら連続的で自然な揺らぎを生成します。各パーティクルがPerlinノイズから取得した角度に従って移動することで、目に見えない風の流れを1000個以上の粒子で可視化。雲、炎、水—流体シミュレーションによって、私たちは「見えないものを見る」力を手に入れました。',
            // Stage 4: 成長
            'ジョゼフ・フーリエが発見した「波の重ね合わせ」の原理。複雑な波形も、単純な正弦波（サイン波）の和として表現できる—これは音楽、光、そして時間そのものを記述する数学です。実際の気候データに基づく周期関数を重ね合わせることで、リアルな年輪パターンを生成。年輪は、時間を空間に変換した「データの物質化」なのです。',
            // Stage 5: 木材
            '森から街へ、生命エネルギーが移動する。直線的なグリッドは人間の理性と秩序を象徴し、有機的な流れは自然の力を表します。二つの世界が出会う瞬間です。フーリエ級数により、複数周波数の波を重ね合わせて針葉の繊細な波を表現。森と都市をつなぐ生命パルスの伝播。',
            // Stage 6: 加工
            'ボロノイ図は、空間を「最も近い点」で分割する幾何学パターン。細胞、キリンの模様、領土の境界線—自然も社会も、この原理で空間を分け合っています。数学は、自然界に潜む秩序を明らかにします。デジタルファブリケーションの本質は、「デザインデータ → 工作機械の動作」への変換。このステージでは、人とマシンの協働を表現。',
            // Stage 7: 端材
            '重力に従って舞い落ちる軌跡は、放物線（ベジェ曲線）を描きます。ガリレオが発見した法則—すべての物体は等しく落下する。端材も、完成品も、等しく価値を持つという思想がここにあります。時間を通じた「拡散 → 最大散乱 → 収束」のサイクルを表現。',
            // Stage 8: 再生
            '菌類の菌糸ネットワーク（Mycelial Network）は、森の地下で木々をつなぎ、養分を分配する「インターネット」です。分解者は破壊者ではなく、生命の循環を支える協力者。Stage 8はStage 1の種子パターン（Phyllotaxis、DNA螺旋）を中心に再現し、終わりが新しい始まりであることを表現。永遠の循環を数学的に記述します。',
            // Stage 9: 未来
            '対数螺旋（Logarithmic Spiral）—それは成長しても形を変えない、永遠の美の象徴です。オウムガイ、銀河、台風、DNAの二重螺旋—スケールが変わっても同じパターンが現れる「自己相似形（フラクタル）」。黄金比（φ = 1.618…）は、ヒマワリの種の配置、オウムガイの殻、そして銀河の渦巻きにも現れる普遍的比率。ミクロ（種子）とマクロ（銀河）を同じ数学法則で表現し、スケールを超えた生命の本質を示します。'
        ];
        
        // 各ステージの物語・解説（従来版、互換性のため残す）
        const stageStories = [
            '', // index 0 is empty
            '雪深い盛岡の森で、一粒の種子が春を待つ。フィボナッチ数列に従う葉序（Phyllotaxis）パターンは、自然界で最も効率的な配置。137.5°の黄金角が、無限の可能性を秘めた生命の設計図を描く。',
            '雪解けとともに、種は大地を突き破る。L-systemアルゴリズムが描くフラクタル成長は、単純なルールから複雑な形を生み出す自然の知恵。光へ向かう衝動が、最初の枝分かれを決める。',
            '風が吹けば、若い唐松は全身で応える。Perlin Noiseが生む有機的な揺らぎは、決して同じパターンを繰り返さない。風との対話が、しなやかで強い幹を育てる。',
            '100年の歳月が、年輪に刻まれる。春の柔らかな早材、秋の硬い晩材。同心円に記録された気候の記憶は、木材の強度と美しさの源。時間が積層となって価値を生む。',
            '伐採は終わりではなく、新たな始まり。100年育った木が、人の暮らしを100年支える。ランダムウォークで表現された断面は、変容の瞬間を捉える。役割のバトンタッチ。',
            'CNCの精密なグリッドと、職人の手による鉋の波紋。デジタルと手仕事が融合する瞬間。蟻継ぎの幾何学は、釘を使わず木と木を結ぶ先人の知恵。新旧の技術が対話する。',
            '加工で生まれる端材は、廃棄物ではない。ボロノイ図のように領域を分け合い、新たな価値を待つ断片たち。散らばった記憶が、創造的活用によって再び集まる予感。',
            '土に還る木材を、菌糸のネットワークが分解する。L-systemで広がる地下の循環は、目に見えない森の心臓。分解された養分は、次の生命を育む糧となる。終わりが始まりに。',
            '一本の唐松の循環が、宇宙の循環と重なる。対数螺旋は、台風も銀河も貫く普遍的な形。星々の間に、新しい種子が散らばる。盛岡の森から、無限のスケールへ。循環は続く。'
        ];
        
        // パーリンノイズ実装（決定論的バージョン）
        class PerlinNoise {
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
        
        let perlin = new PerlinNoise();
        
        // Perlin Noiseのキャッシュをリセットする関数
        function resetPerlinNoise() {
            perlin = new PerlinNoise();
        }
        
        document.getElementById('growth-power').addEventListener('input', (e) => {
            growthPower = parseInt(e.target.value);
            document.getElementById('growth-value').textContent = growthPower + '%';
            generateAllPatterns();
        });
        
        document.getElementById('organic-nature').addEventListener('input', (e) => {
            organicNature = parseInt(e.target.value);
            document.getElementById('organic-value').textContent = organicNature + '%';
            generateAllPatterns();
        });
        
        document.getElementById('time-flow').addEventListener('input', (e) => {
            timeFlow = parseInt(e.target.value);
            document.getElementById('time-value').textContent = timeFlow;
            generateAllPatterns();
        });
        
        function generatePattern(canvas, stage, gp, on, tf) {
            const ctx = canvas.getContext('2d');
            const size = 300;
            canvas.width = size;
            canvas.height = size;
            
            // 白背景
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, size, size);
            
            ctx.strokeStyle = 'black';
            ctx.fillStyle = 'black';
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            const center = size / 2;
            const gpNorm = gp / 100;
            const onNorm = on / 100;
            const tfNorm = tf / 100;
            
            const gpEffect = Math.pow(gpNorm, 1.3);
            const onEffect = Math.pow(onNorm, 0.8);
            const weight = 1 + (tfNorm * (stage - 5) / 3);
            
            ctx.save();
            
            switch(stage) {
                case 1: drawSeed(ctx, center, gpEffect, onEffect, weight); break;
                case 2: drawSprout(ctx, center, gpEffect, onEffect, weight); break;
                case 3: drawSapling(ctx, center, gpEffect, onEffect, weight); break;
                case 4: drawGrowth(ctx, center, gpEffect, onEffect, weight); break;
                case 5: drawTimber(ctx, center, gpEffect, onEffect, weight); break;
                case 6: drawProcessing(ctx, center, gpEffect, onEffect, weight); break;
                case 7: drawScrap(ctx, center, gpEffect, onEffect, weight); break;
                case 8: drawRegeneration(ctx, center, gpEffect, onEffect, weight); break;
                case 9: drawFuture(ctx, center, gpEffect, onEffect, weight); break;
            }
            
            ctx.restore();
        }
        
        // 1. 種 - 結晶化する時間（統合版）
        function drawSeed(ctx, center, gp, on, weight) {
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
        
        // 2. 芽 - 量子的跳躍（暗闇から光へ）
        function drawSprout(ctx, center, gp, on, weight) {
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
        
        // 3. 若木 - 風に揺れる生命（Perlinフロー）
        function drawSapling(ctx, center, gp, on, weight) {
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
        
        // 4. 成長 - 100年の記憶を刻む年輪（統合版）
        function drawGrowth(ctx, center, gp, on, weight) {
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
        
        // 5. 木材 - エネルギーの変容（パラメトリック表現）
        function drawTimber(ctx, center, gp, on, weight) {
            // シードをリセット（同じパラメータなら同じ結果を保証）
            resetRandomForStage(5);
            
            const forestZone = center - 50 - gp * 10; // gpで左に広がる
            const cityZone = center + 50 + gp * 10;   // gpで右に広がる
            
            // === 左側: 森の生命エネルギー ===
            
            // 岩手山のシルエット（背景）
            const mountainBase = 250;
            const mountainPeak = 50 + (1 - gp * 0.5) * 40; // gpで山の高さが大きく変化
            const mountainWidth = 35 + gp * 15; // gpで山の幅が変化
            
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(forestZone - mountainWidth, mountainBase);
            // 左斜面（パラメトリック曲線）
            for (let i = 0; i <= 20; i++) {
                const t = i / 20;
                const x = forestZone - mountainWidth + t * mountainWidth;
                const y = mountainBase - Math.pow(t, 0.7) * (mountainBase - mountainPeak);
                const noise = perlin.get(i * 0.3, 0.5 + noiseOffset) * on * 5;
                ctx.lineTo(x, y + noise);
            }
            // 右斜面
            for (let i = 0; i <= 20; i++) {
                const t = i / 20;
                const x = forestZone + t * mountainWidth;
                const y = mountainPeak + Math.pow(t, 1.4) * (mountainBase - mountainPeak);
                const noise = perlin.get((20 + i) * 0.3, 0.5 + noiseOffset) * on * 8;
                ctx.lineTo(x, y + noise);
            }
            ctx.stroke();
            
            // 唐松の生命パルス（同心円の波動）
            const treePosY = 150 + on * 8; // 位置を上げて大きな年輪も収まるように
            const pulseWaves = Math.floor(5 + gp * 10 + on * 3); // gp, onで波の数が変化
            
            for (let i = 0; i < pulseWaves; i++) {
                const t = i / pulseWaves;
                const radius = (5 + i * 7 + gp * 4) * weight; // 半径を大きく
                const opacity = 1 - t * 0.6;
                
                ctx.lineWidth = 0.4 + opacity * (1 + gp * 0.5 + on * 0.3); // on でも太さ変化
                ctx.beginPath();
                
                const segments = 32;
                for (let j = 0; j <= segments; j++) {
                    const angle = (j / segments) * Math.PI * 2;
                    // onが低いと整った円、高いと有機的に
                    const noise = perlin.get(
                        Math.cos(angle) * i * 0.2 + noiseOffset,
                        Math.sin(angle) * i * 0.2
                    ) * on * on * 5;
                    
                    const r = radius + noise;
                    const x = forestZone + r * Math.cos(angle);
                    const y = treePosY + r * Math.sin(angle);
                    
                    if (j === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.closePath();
                ctx.stroke();
            }
            
            // 針葉の放射パターン（唐松特有）
            const needleCount = Math.floor(8 + gp * 15 + on * 5); // gp, onで針葉の数が変化
            
            for (let i = 0; i < needleCount; i++) {
                const angle = (i / needleCount) * Math.PI * 2;
                const length = 10 + gp * 15 + on * 8; // gp, onで長さが変化
                
                // フーリエ級数的な波（針葉の繊細さ）
                ctx.lineWidth = 0.2 + seededRandom() * (0.3 + gp * 0.3 + on * 0.2); // gp, onで太さ変化
                ctx.beginPath();
                
                const segments = 15;
                for (let j = 0; j <= segments; j++) {
                    const t = j / segments;
                    const r = length * t;
                    
                    // 複数の周波数を重ね合わせ
                    const wave = Math.sin(t * Math.PI * 4) * 2 * on +
                                Math.sin(t * Math.PI * 8) * 1 * on;
                    
                    const x = forestZone + (r + wave) * Math.cos(angle);
                    const y = treePosY + (r + wave) * Math.sin(angle);
                    
                    if (j === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            
            // 秋の黄葉（波のパターン）
            const autumnWaves = Math.floor(3 + gp * 6 + on * 4); // gp, onで波の数が変化
            
            for (let i = 0; i < autumnWaves; i++) {
                const baseY = 120 + i * (18 - gp * 5); // gpで間隔が変化
                const amplitude = 6 + gp * 10 + on * 5; // gp, onで振幅が変化
                const frequency = 0.15 + i * 0.05;
                
                ctx.lineWidth = 0.4 + i * 0.2;
                ctx.beginPath();
                
                for (let x = forestZone - 30; x <= forestZone + 30; x += 2) { // 範囲を縮小
                    const y = baseY + amplitude * Math.sin(x * frequency + i);
                    const noise = perlin.get(x * 0.05, i * 0.3) * on * 5;
                    
                    if (x === forestZone - 40) ctx.moveTo(x, y + noise);
                    else ctx.lineTo(x, y + noise);
                }
                ctx.stroke();
            }
            
            // === 中央: 変容のエネルギー流 ===
            
            // 北上川のような流れ（ベジェ曲線）
            const flowCount = Math.floor(15 + gp * 40 * weight);
            
            for (let i = 0; i < flowCount; i++) {
                const startY = 50 + (i / flowCount) * 200;
                const curvature = (seededRandom() - 0.5) * 40 * on;
                
                ctx.lineWidth = 0.2 + seededRandom() * (0.8 * gp);
                ctx.beginPath();
                ctx.moveTo(forestZone + 20, startY);
                
                // 3次ベジェ曲線でエネルギーの流れ
                const cp1x = forestZone + 30;
                const cp1y = startY + curvature;
                const cp2x = cityZone - 30;
                const cp2y = startY - curvature;
                const endX = cityZone - 20;
                const endY = startY + (seededRandom() - 0.5) * 20;
                
                ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, endX, endY);
                ctx.stroke();
            }
            
            // 粒子の再構成（変容の瞬間）
            const particles = Math.floor(30 + gp * 80);
            
            for (let i = 0; i < particles; i++) {
                const t = i / particles;
                const x = center + (seededRandom() - 0.5) * 30;
                const y = 60 + t * 190;
                
                // 螺旋運動する粒子
                const spiralAngle = t * Math.PI * 4;
                const spiralRadius = (seededRandom() - 0.5) * 15 * on;
                const px = x + spiralRadius * Math.cos(spiralAngle);
                const py = y;
                
                const size = 0.5 + seededRandom() * 1.5 * gp;
                
                ctx.beginPath();
                ctx.arc(px, py, size, 0, Math.PI * 2);
                ctx.fill();
            }
            
            // パラメトリック時間軸（正弦波の重ね合わせ）
            const timeWaves = Math.floor(3 + gp * 7);
            
            for (let wave = 0; wave < timeWaves; wave++) {
                const amplitude = 15 + wave * 3;
                const frequency = 0.08 + wave * 0.02;
                const phase = wave * (Math.PI / 3);
                
                ctx.lineWidth = 0.3 + wave * 0.15;
                ctx.beginPath();
                
                for (let y = 50; y <= 250; y += 2) {
                    const x = center + amplitude * Math.sin(y * frequency + phase);
                    
                    if (y === 50) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            
            // === 右側: 街での新しい生命 ===
            
            // 木目のパラメトリック表現（サイン波の合成）
            const grainLayers = Math.floor(20 + gp * 40);
            
            for (let i = 0; i < grainLayers; i++) {
                const y = 80 + (i / grainLayers) * 160; // 範囲を調整
                
                ctx.lineWidth = 0.2 + (i % 5 === 0 ? 0.4 : 0);
                ctx.beginPath();
                
                for (let x = cityZone - 35; x <= cityZone + 35; x += 1) { // 範囲を縮小
                    const freq1 = 0.3;
                    const freq2 = 0.8;
                    const amp1 = 3 * on;
                    const amp2 = 1.5 * on;
                    
                    const wave = amp1 * Math.sin(x * freq1 + i * 0.1) +
                                amp2 * Math.sin(x * freq2 + i * 0.2);
                    
                    const finalY = y + wave;
                    
                    if (x === cityZone - 40) ctx.moveTo(x, finalY);
                    else ctx.lineTo(x, finalY);
                }
                ctx.stroke();
            }
            
            // 幾何学的な家具パターン
            const furniturePatterns = Math.floor(2 + gp * 4);
            
            for (let i = 0; i < furniturePatterns; i++) {
                const py = 100 + i * 50;
                const size = 20 + gp * 15;
                
                // 黄金比的な配置
                const phi = (1 + Math.sqrt(5)) / 2;
                const smallSize = size / phi;
                
                ctx.lineWidth = 1;
                ctx.beginPath();
                
                // 矩形の入れ子（フィボナッチ的）
                ctx.rect(cityZone - size / 2, py, size, size / phi);
                ctx.rect(cityZone - size / 2, py, smallSize, smallSize);
                ctx.stroke();
                
                // 対角線（構造の美）
                ctx.lineWidth = 0.4;
                ctx.beginPath();
                ctx.moveTo(cityZone - size / 2, py);
                ctx.lineTo(cityZone + size / 2, py + size / phi);
                ctx.moveTo(cityZone + size / 2, py);
                ctx.lineTo(cityZone - size / 2, py + size / phi);
                ctx.stroke();
            }
            
            // 生命エネルギーの継続（炭素固定の波動）
            const carbonWaves = Math.floor(8 + gp * 15);
            
            for (let i = 0; i < carbonWaves; i++) {
                const angle = (i / carbonWaves) * Math.PI;
                const radius = 25 + i * 3;
                
                ctx.lineWidth = 0.3 + (carbonWaves - i) * 0.05;
                ctx.beginPath();
                
                const segments = 20;
                for (let j = 0; j <= segments; j++) {
                    const t = j / segments;
                    const a = angle + t * Math.PI;
                    const r = radius + Math.sin(t * Math.PI * 3) * 3 * on;
                    
                    const x = cityZone + r * Math.cos(a);
                    const y = 240 + r * Math.sin(a);
                    
                    if (j === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }
                ctx.stroke();
            }
            
            // === 循環の完結: 森→街→森 ===
            
            // 大きな循環の弧（対数螺旋的）
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            
            const arcSegments = 50;
            for (let i = 0; i <= arcSegments; i++) {
                const t = i / arcSegments;
                
                // 街から森へ還る軌跡（カテナリー曲線的）
                const x = cityZone + (forestZone - cityZone) * t;
                const sag = Math.sin(t * Math.PI) * 25;
                const y = 265 + sag;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            
            // 循環を示す記号（∞）
            ctx.font = '12px serif';
            ctx.fillText('∞', center - 5, 278);
        }
        
        // 6. 加工 - 時系列の加工プロセス（統合版）
        function drawProcessing(ctx, center, gp, on, weight) {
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
        
        // 7. 端材 - 散らばる記憶、集まる予感（統合版）
        function drawScrap(ctx, center, gp, on, weight) {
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
        
        // 8. 再生 - 循環の完結（土へ還り、新たな生命へ）統合版
        function drawRegeneration(ctx, center, gp, on, weight) {
            // シードをリセット（同じパラメータなら同じ結果を保証）
            resetRandomForStage(8);
            
            // === 時間による物語の変化 ===
            // 過去でも豊かな状態を表現するため、時間を大胆にリマップ
            // weight=0で既に半分分解が進んでいる状態から開始
            const timeAdjusted = weight < 1 ? 0.5 + weight * 0.5 : weight;
            
            // timeAdjusted: 0.5〜1.0（過去→現在）: 分解と再生の開始
            // timeAdjusted: 1.0〜2.0（現在→未来）: 完全な再生へ
            const decompositionProgress = Math.min(1, timeAdjusted); // 0.5〜1
            const regenerationProgress = Math.max(0, (timeAdjusted - 0.7) * 2); // 早めに再生開始
            
            const goldenAngle = 137.5 * (Math.PI / 180);
            const phi = (1 + Math.sqrt(5)) / 2;
            
            // === 断片の配置（分解していく端材）- 最初から密集、より多く ===
            const numFragments = Math.floor(35 + gp * 80); // より多く
            const spiralTurns = 4 + gp * 6; // より多くの回転
            
            for (let i = 0; i < numFragments; i++) {
                const t = i / numFragments;
                
                // 黄金角による螺旋配置（最初から中心に近い）
                const angle = t * spiralTurns * Math.PI * 2;
                const maxDist = 70 * Math.max(0.2, 1 - decompositionProgress * 0.8); // より小さく
                const startDist = maxDist * (0.5 + t * 0.5); // より中心に
                
                const noise = perlin.get(i * 0.3, angle * 0.2 + noiseOffset) * on * 6;
                const startX = center + (startDist + noise) * Math.cos(angle);
                const startY = center + (startDist + noise) * Math.sin(angle);
                
                // === 断片（分解で小さくなる） ===
                const fragmentSize = (2 + gp * 7) * (1 - decompositionProgress * 0.6);
                const fragmentRings = Math.floor(2 + gp * 3);
                
                // 透明度（分解で薄くなる）
                const fragmentOpacity = 0.4 + (1 - decompositionProgress) * 0.6;
                
                ctx.save();
                ctx.translate(startX, startY);
                ctx.rotate(angle);
                
                for (let j = 0; j < fragmentRings; j++) {
                    const r = (j + 1) * (fragmentSize / fragmentRings);
                    ctx.strokeStyle = `rgba(0, 0, 0, ${fragmentOpacity})`;
                    ctx.lineWidth = 0.3 + (1 - decompositionProgress) * 0.3;
                    ctx.beginPath();
                    ctx.arc(0, 0, r, 0, Math.PI * 2);
                    ctx.stroke();
                }
                ctx.restore();
                
                // === 中心への養分の流れ（有機的な曲線）- より濃く、太く、常に表示 ===
                if (decompositionProgress > 0) { // 常に表示
                    ctx.strokeStyle = `rgba(0, 0, 0, ${0.25 + decompositionProgress * 0.45})`; // より濃く
                    ctx.lineWidth = 0.4 + decompositionProgress * (0.9 + gp * 1.5); // より太く
                    ctx.beginPath();
                    ctx.moveTo(startX, startY);
                    
                    const flowSegments = 15;
                    for (let j = 1; j <= flowSegments; j++) {
                        const ft = j / flowSegments;
                        const currentAngle = angle - ft * spiralTurns * Math.PI * 0.4;
                        const currentDist = startDist * (1 - ft * decompositionProgress);
                        const flowNoise = perlin.get(i * 0.2 + ft * 4, currentAngle + noiseOffset) * on * 8;
                        
                        const x = center + (currentDist + flowNoise) * Math.cos(currentAngle);
                        const y = center + (currentDist + flowNoise) * Math.sin(currentAngle);
                        ctx.lineTo(x, y);
                    }
                    ctx.stroke();
                }
            }
            
            ctx.strokeStyle = 'black'; // リセット
            
            // === 土壌微生物のパーティクル（分解を促進）- より多く、常に表示 ===
            if (decompositionProgress > 0) { // 常に表示
                const numMicrobes = Math.floor(80 + gp * 150 * decompositionProgress); // より多く
                
                for (let i = 0; i < numMicrobes; i++) {
                    const angle = i * goldenAngle * 1.5;
                    const radius = 20 + (i / numMicrobes) * 90 * (1 - decompositionProgress * 0.3);
                    const microbeNoise = perlin.get(i * 0.4, noiseOffset * 3) * on * 20;
                    
                    const drift = Math.sin(angle + weight * 3) * 10 * on;
                    
                    const microbeX = center + (radius + microbeNoise + drift) * Math.cos(angle);
                    const microbeY = center + (radius + microbeNoise + drift) * Math.sin(angle);
                    
                    const microbeSize = 0.3 + seededRandom() * (1 + gp * 1.2) * decompositionProgress;
                    
                    ctx.fillStyle = `rgba(0, 0, 0, ${0.2 + seededRandom() * 0.3})`;
                    ctx.beginPath();
                    ctx.arc(microbeX, microbeY, microbeSize, 0, Math.PI * 2);
                    ctx.fill();
                }
                
                ctx.fillStyle = 'black';
            }
            
            // === 菌糸ネットワーク（L-system的な広がり）- より太く、長く、常に表示 ===
            if (decompositionProgress > 0 && gp > 0) { // 常に表示、gp閾値も撤廃
                const numHyphae = Math.floor(15 + gp * 35); // より多く
                
                for (let i = 0; i < numHyphae; i++) {
                    const startAngle = (i / numHyphae) * Math.PI * 2;
                    const startRadius = 20 + seededRandom() * 25;
                    
                    let x = center + startRadius * Math.cos(startAngle);
                    let y = center + startRadius * Math.sin(startAngle);
                    
                    ctx.strokeStyle = `rgba(0, 0, 0, ${0.2 + decompositionProgress * 0.4})`; // より濃く
                    ctx.lineWidth = 0.3 + gp * 0.5; // より太く
                    ctx.beginPath();
                    ctx.moveTo(x, y);
                    
                    // 菌糸の成長
                    let currentAngle = startAngle;
                    const segments = Math.floor(8 + gp * 12);
                    
                    for (let j = 0; j < segments; j++) {
                        const segmentLength = 4 + seededRandom() * 8;
                        const angleChange = (seededRandom() - 0.5) * 0.8;
                        currentAngle += angleChange;
                        
                        const noise = perlin.get(x * 0.05, y * 0.05) * on * 8;
                        x += segmentLength * Math.cos(currentAngle) + noise;
                        y += segmentLength * Math.sin(currentAngle) + noise;
                        
                        ctx.lineTo(x, y);
                        
                        // 分岐（確率的）
                        if (seededRandom() < 0.2 && j < segments - 2) {
                            ctx.stroke();
                            ctx.beginPath();
                            ctx.moveTo(x, y);
                        }
                    }
                    ctx.stroke();
                }
                
                ctx.strokeStyle = 'black';
            }
            
            // === 複数の黄金比螺旋（循環のエネルギー）- 常に表示 ===
            if (decompositionProgress > 0) { // 常に表示
                const numSpirals = Math.floor(3 + gp * 6); // より多く
                
                for (let s = 0; s < numSpirals; s++) {
                    const spiralOffset = (s / numSpirals) * Math.PI * 2;
                    const spiralOpacity = 0.08 + decompositionProgress * (0.1 + gp * 0.15); // ベース透明度追加
                    
                    ctx.strokeStyle = `rgba(0, 0, 0, ${spiralOpacity})`;
                    ctx.lineWidth = 0.4 + gp * 0.8;
                    ctx.beginPath();
                    
                    const spiralSegments = 50;
                    for (let i = 0; i <= spiralSegments; i++) {
                        const t = i / spiralSegments;
                        const angle = spiralOffset + t * Math.PI * 4;
                        const r = t * 60 * decompositionProgress / phi;
                        
                        const px = center + r * Math.cos(angle);
                        const py = center + r * Math.sin(angle);
                        
                        if (i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.stroke();
                }
                
                ctx.strokeStyle = 'black';
            }
            
            // === 中心の新しい種子（Stage 1へ循環）===
            const seedRadius = 8 + gp * 22 + regenerationProgress * 15; // Stage 1と同様の成長
            const seedOpacityBase = 0.6 + decompositionProgress * 0.3 + regenerationProgress * 0.1;
            
            // 外側の円（種子の外殻）
            ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase})`;
            ctx.lineWidth = 1.5 + gp * 2.5;
            ctx.beginPath();
            ctx.arc(center, center, seedRadius, 0, Math.PI * 2);
            ctx.stroke();
            
            // === Phyllotaxis（葉序）パターン - Stage 1の種子と同じ ===
            const phyllotaxisPoints = Math.floor(40 + gp * 80 + regenerationProgress * 50); // 成長で増加
            const phyllotaxisScale = seedRadius * 0.9 / Math.sqrt(phyllotaxisPoints);
            const phylloGoldenAngle = 137.5 * (Math.PI / 180);
            
            const phylloCoords = [];
            
            // 葉序の点を計算
            for (let i = 1; i <= phyllotaxisPoints; i++) {
                const angle = i * phylloGoldenAngle;
                const radius = phyllotaxisScale * Math.sqrt(i);
                
                if (radius < seedRadius * 0.9) {
                    const px = center + radius * Math.cos(angle);
                    const py = center + radius * Math.sin(angle);
                    phylloCoords.push({ x: px, y: py, index: i });
                }
            }
            
            // 葉序の線（成長の軌跡）
            ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase * 0.6})`;
            ctx.lineWidth = 0.25 + gp * 0.35 + regenerationProgress * 0.2;
            ctx.beginPath();
            
            for (let i = 0; i < phylloCoords.length - 1; i++) {
                const current = phylloCoords[i];
                const next = phylloCoords[i + 1];
                
                if (i === 0) ctx.moveTo(current.x, current.y);
                ctx.lineTo(next.x, next.y);
            }
            ctx.stroke();
            
            // 葉序の点（細胞/将来の葉芽）
            ctx.fillStyle = `rgba(0, 0, 0, ${seedOpacityBase})`;
            const baseDotRadius = 0.4 + gp * 0.8 + regenerationProgress * 0.4;
            
            for (let i = 0; i < phylloCoords.length; i++) {
                const point = phylloCoords[i];
                const t = i / phylloCoords.length;
                
                // 中心ほど大きく（古い細胞）、外側ほど小さく（新しい細胞）
                const cellSize = baseDotRadius * (1.4 - t * 0.6);
                
                ctx.beginPath();
                ctx.arc(point.x, point.y, cellSize, 0, Math.PI * 2);
                ctx.fill();
                
                // 成長の力強さが高い場合、外側の点に放射線（生命の躍動）
                if (gp > 0.4 && t > 0.6 && i % 5 === 0) {
                    const rayLength = 2 + gp * 4 + regenerationProgress * 3;
                    const rayAngle = Math.atan2(point.y - center, point.x - center);
                    
                    ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase * 0.7})`;
                    ctx.lineWidth = 0.3 + gp * 0.4;
                    ctx.beginPath();
                    ctx.moveTo(point.x, point.y);
                    ctx.lineTo(
                        point.x + rayLength * Math.cos(rayAngle),
                        point.y + rayLength * Math.sin(rayAngle)
                    );
                    ctx.stroke();
                }
            }
            
            // DNA二重螺旋（遺伝情報）- Stage 1と同じ、中心に配置
            const dnaSeedRadius = seedRadius * 0.2;
            const dnaSeedTurns = 1 + gp * 0.8;
            const dnaSeedSegments = 20;
            
            ctx.strokeStyle = `rgba(0, 0, 0, ${seedOpacityBase * 0.8})`;
            ctx.lineWidth = 0.2 + gp * 0.15;
            
            // 第1螺旋
            ctx.beginPath();
            for (let i = 0; i <= dnaSeedSegments; i++) {
                const t = i / dnaSeedSegments;
                const angle = t * dnaSeedTurns * Math.PI * 2;
                const z = t * 2 - 1; // -1 to 1
                
                const x = center + dnaSeedRadius * Math.cos(angle) * (0.3 + z * z * 0.7);
                const y = center + dnaSeedRadius * z;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            
            // 第2螺旋（180度位相ずれ）
            ctx.beginPath();
            for (let i = 0; i <= dnaSeedSegments; i++) {
                const t = i / dnaSeedSegments;
                const angle = t * dnaSeedTurns * Math.PI * 2 + Math.PI;
                const z = t * 2 - 1;
                
                const x = center + dnaSeedRadius * Math.cos(angle) * (0.3 + z * z * 0.7);
                const y = center + dnaSeedRadius * z;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
            
            ctx.strokeStyle = 'black';
            ctx.fillStyle = 'black';
            
            // === 外側への新しい種子の拡散（フィボナッチ配置）===
            if (regenerationProgress > 0 || decompositionProgress > 0.7) {
                const numOuterSeeds = Math.floor(12 + regenerationProgress * 35);
                
                for (let i = 0; i < numOuterSeeds; i++) {
                    const angle = i * goldenAngle;
                    const radius = seedRadius * 1.8 + (i / numOuterSeeds) * (15 + regenerationProgress * 30);
                    
                    const outerSeedX = center + radius * Math.cos(angle);
                    const outerSeedY = center + radius * Math.sin(angle);
                    const outerSeedSize = 0.5 + regenerationProgress * 1.8;
                    
                    const outerSeedOpacity = Math.max(regenerationProgress * 0.6, (decompositionProgress - 0.7) * 1.8);
                    ctx.fillStyle = `rgba(0, 0, 0, ${outerSeedOpacity})`;
                    ctx.beginPath();
                    ctx.arc(outerSeedX, outerSeedY, outerSeedSize, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // 大きめの種子には回折十字（Stage 1のエコー）
                    if (outerSeedSize > 1.2 && i % 4 === 0) {
                        const crossSize = outerSeedSize * (1.5 + regenerationProgress);
                        ctx.strokeStyle = `rgba(0, 0, 0, ${outerSeedOpacity * 0.6})`;
                        ctx.lineWidth = 0.2 + regenerationProgress * 0.3;
                        ctx.beginPath();
                        ctx.moveTo(outerSeedX - crossSize, outerSeedY);
                        ctx.lineTo(outerSeedX + crossSize, outerSeedY);
                        ctx.moveTo(outerSeedX, outerSeedY - crossSize);
                        ctx.lineTo(outerSeedX, outerSeedY + crossSize);
                        ctx.stroke();
                    }
                }
            }
            
            ctx.strokeStyle = 'black';
            ctx.fillStyle = 'black';
        }
        
        // 9. 未来 - 循環の宇宙スケール（種子から銀河へ）統合版
        function drawFuture(ctx, center, gp, on, weight) {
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
        
        var drawers = [null, drawSeed, drawSprout, drawSapling, drawGrowth, drawTimber, drawProcessing, drawScrap, drawRegeneration, drawFuture];
        function prepare(g, o, t) {
            growthPower = g; organicNature = o; timeFlow = t;
            resetPerlinNoise(); setSeed(42); noiseOffset = seededRandom() * 10000;
        }
        return {
            // 旧版 generateAllPatterns と同じ手順で 1 枚描く
            draw: function (canvas, stage, g, o, t) { prepare(g, o, t); generatePattern(canvas, stage, g, o, t); },
            // 旧版 generateSVG と同じ手順（canvas2svg）で SVG を作る
            svg: function (stage, g, o, t) {
                prepare(g, o, t);
                var ctx = new C2S(300, 300);
                ctx.strokeStyle = 'black'; ctx.fillStyle = 'black'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
                var w = 1 + ((t / 100) * (stage - 5) / 3);
                ctx.save();
                drawers[stage](ctx, 150, Math.pow(g / 100, 1.3), Math.pow(o / 100, 0.8), w);
                var s = ctx.getSerializedSvg();
                s = s.replace(/<svg[^>]*>/, '<svg version="1.1" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="39mm" height="39mm" viewBox="0 0 300 300">');
                return s.replace(/\s*paint-order="[^"]*"/g, '');
            }
        };
};
