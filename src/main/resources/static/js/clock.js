(function () {
    "use strict";

    var use24h = true;
    var weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

    function pad(n, len) {
        return String(n).padStart(len || 2, "0");
    }

    var NS = "http://www.w3.org/2000/svg";

    // ---------- 简约式 ----------
    var elHours = document.getElementById("timeHours");
    var elMinutes = document.getElementById("timeMinutes");
    var elSeconds = document.getElementById("timeSeconds");
    var elDate = document.getElementById("dateLine");
    var handHour = document.getElementById("handHour");
    var handMinute = document.getElementById("handMinute");
    var handSecond = document.getElementById("handSecond");

    // ---------- 翻页式 ----------
    var flipClock = document.getElementById("flipClock");
    var flipDate = document.getElementById("flipDate");
    var flipCards = [];

    // ---------- 卡通式 ----------
    var cartoonClock = document.getElementById("cartoonClock");
    var cartoonDate = document.getElementById("cartoonDate");
    var cartoonDigits = [];

    // ---------- 数字式（七段数码管） ----------
    var segClock = document.getElementById("segClock");
    var segDate = document.getElementById("segDate");
    var segDigits = [];
    var segColons = [];
    var segLast = ["", "", "", "", "", ""];
    var lastDateStr = "";

    // ---------- 复古翻页式 ----------
    var retroClock = document.getElementById("retroClock");
    var retroDate = document.getElementById("retroDate");
    var retroCards = [];

    // 段码顺序：a, b, c, d, e, f, g
    var SEG = {
        "0": [1, 1, 1, 1, 1, 1, 0],
        "1": [0, 1, 1, 0, 0, 0, 0],
        "2": [1, 1, 0, 1, 1, 0, 1],
        "3": [1, 1, 1, 1, 0, 0, 1],
        "4": [0, 1, 1, 0, 0, 1, 1],
        "5": [1, 0, 1, 1, 0, 1, 1],
        "6": [1, 0, 1, 1, 1, 1, 1],
        "7": [1, 1, 1, 0, 0, 0, 0],
        "8": [1, 1, 1, 1, 1, 1, 1],
        "9": [1, 1, 1, 1, 0, 1, 1]
    };

    // ---------- 翻页卡片 ----------
    // 经典翻页钟结构：静态上下半片 + 一片双面翻板。
    // 翻板正面显示旧值上半片，背面显示新值下半片，绕中缝轴整体翻 180°：
    // 正面翻下露出静态上半片（新值），背面落地后显示下半片（新值）。
    var FLIP_MS = 400;  // 与 CSS 中 .is-flipping 的 transition 时长保持一致

    function createFlipCard() {
        var root = document.createElement("div");
        root.className = "flip-card";

        function makeHalf(className) {
            var el = document.createElement("div");
            el.className = className;
            var num = document.createElement("span");
            num.className = "flip-card__num";
            el.appendChild(num);
            root.appendChild(el);
            return el;
        }

        var topEl = makeHalf("flip-card__half flip-card__top");
        var bottomEl = makeHalf("flip-card__half flip-card__bottom");

        var flapEl = document.createElement("div");
        flapEl.className = "flip-card__flap";
        var frontEl = document.createElement("div");
        frontEl.className = "flip-card__face flip-card__face--front";
        var backEl = document.createElement("div");
        backEl.className = "flip-card__face flip-card__face--back";
        var frontNum = document.createElement("span");
        frontNum.className = "flip-card__num";
        var backNum = document.createElement("span");
        backNum.className = "flip-card__num";
        frontEl.appendChild(frontNum);
        backEl.appendChild(backNum);
        flapEl.appendChild(frontEl);
        flapEl.appendChild(backEl);
        root.appendChild(flapEl);

        var card = {
            root: root,
            top: topEl.firstChild,
            bottom: bottomEl.firstChild,
            front: frontNum,
            back: backNum,
            value: null,
            busy: false
        };

        var finishTimer = null;

        // 动画结束：翻板复位到初始姿态，正面与背面均显示当前值
        function settle() {
            if (finishTimer !== null) {
                window.clearTimeout(finishTimer);
                finishTimer = null;
            }
            flapEl.classList.remove("is-flipping");
            card.front.textContent = card.value;
            card.back.textContent = card.value;
            card.busy = false;
        }

        card.setValue = function (v) {
            v = String(v);
            if (v === card.value) {
                return;
            }
            if (card.value === null) {
                card.value = v;
                card.top.textContent = v;
                card.bottom.textContent = v;
                card.front.textContent = v;
                card.back.textContent = v;
                return;
            }
            if (card.busy) {
                settle();
            }
            var oldVal = card.value;
            card.value = v;
            card.busy = true;

            // 静态下半片立即显示新值，静态上半片等翻板翻起后露出
            card.top.textContent = v;
            card.bottom.textContent = v;

            // 翻板正面 = 旧值上半片，背面 = 新值下半片
            card.front.textContent = oldVal;
            card.back.textContent = v;

            // 复位并强制回流，确保动画重新触发
            flapEl.classList.remove("is-flipping");
            void flapEl.offsetWidth;
            flapEl.classList.add("is-flipping");

            finishTimer = window.setTimeout(settle, FLIP_MS + 60);
        };

        return card;
    }

    // ---------- 构建各视图 ----------
    function buildFlip() {
        var frag = document.createDocumentFragment();
        for (var i = 0; i < 3; i++) {
            if (i === 1 || i === 2) {
                var colon = document.createElement("div");
                colon.className = "flip-colon";
                frag.appendChild(colon);
            }
            var card = createFlipCard();
            flipCards.push(card);
            frag.appendChild(card.root);
        }
        flipClock.appendChild(frag);
    }

    function buildCartoon() {
        var frag = document.createDocumentFragment();
        for (var i = 0; i < 6; i++) {
            if (i === 2 || i === 4) {
                var colon = document.createElement("span");
                colon.className = "cartoon-colon";
                frag.appendChild(colon);
            }
            var d = document.createElement("span");
            d.className = "cartoon-digit c" + i;
            d.textContent = "0";
            cartoonDigits.push(d);
            frag.appendChild(d);
        }
        cartoonClock.appendChild(frag);
    }

    function buildSeg() {
        var coords = [
            [16, 0, 68, 16],
            [84, 16, 16, 66],
            [84, 98, 16, 66],
            [16, 164, 68, 16],
            [0, 98, 16, 66],
            [0, 16, 16, 66],
            [16, 82, 68, 16]
        ];
        var frag = document.createDocumentFragment();
        for (var i = 0; i < 6; i++) {
            if (i === 2 || i === 4) {
                var colon = document.createElement("div");
                colon.className = "seg-colon";
                segColons.push(colon);
                frag.appendChild(colon);
            }
            var svg = document.createElementNS(NS, "svg");
            svg.setAttribute("viewBox", "0 0 100 180");
            svg.setAttribute("class", "seg-digit");
            svg.setAttribute("aria-hidden", "true");
            var rects = [];
            for (var s = 0; s < 7; s++) {
                var r = document.createElementNS(NS, "rect");
                r.setAttribute("x", coords[s][0]);
                r.setAttribute("y", coords[s][1]);
                r.setAttribute("width", coords[s][2]);
                r.setAttribute("height", coords[s][3]);
                r.setAttribute("rx", "4");
                r.classList.add("seg");
                svg.appendChild(r);
                rects.push(r);
            }
            segDigits.push({ svg: svg, rects: rects });
            frag.appendChild(svg);
        }
        segClock.appendChild(frag);
    }

    function buildRetro() {
        var frag = document.createDocumentFragment();
        for (var i = 0; i < 3; i++) {
            if (i === 1 || i === 2) {
                var colon = document.createElement("div");
                colon.className = "flip-colon";
                frag.appendChild(colon);
            }
            var card = createFlipCard();
            retroCards.push(card);
            frag.appendChild(card.root);
        }
        retroClock.appendChild(frag);
    }

    function setSeg(digit, ch) {
        var bits = SEG[ch] || SEG["0"];
        for (var i = 0; i < 7; i++) {
            digit.rects[i].classList.toggle("is-on", bits[i] === 1);
        }
    }

    // ---------- 渲染 ----------
    function render() {
        var now = new Date();
        var h = now.getHours();
        var m = now.getMinutes();
        var s = now.getSeconds();
        var ms = now.getMilliseconds();

        var dh = h;
        if (!use24h) {
            dh = h % 12;
            if (dh === 0) {
                dh = 12;
            }
        }

        var hh = pad(dh);
        var mm = pad(m);
        var ss = pad(s);
        var chars = [hh.charAt(0), hh.charAt(1), mm.charAt(0), mm.charAt(1), ss.charAt(0), ss.charAt(1)];

        // 每秒时间数字变化时播放当前主题对应的音效（仅主界面、无工具面板打开时）
        if (s !== lastTickSecond) {
            lastTickSecond = s;
            if (!isAnyToolOpen()) {
                playThemeSound(document.body.getAttribute("data-style"));
            }
        }

        var dateStr = now.getFullYear() + "年" + pad(now.getMonth() + 1) + "月" +
            pad(now.getDate()) + "日 " + weekdays[now.getDay()];

        // 日期只在跨天时变化，缓存后避免每帧重复写入 DOM
        if (dateStr !== lastDateStr) {
            lastDateStr = dateStr;
            elDate.textContent = dateStr;
            flipDate.textContent = dateStr;
            cartoonDate.textContent = dateStr;
            segDate.textContent = dateStr;
            retroDate.textContent = dateStr;
        }

        // 简约式
        elHours.textContent = hh;
        elMinutes.textContent = mm;
        elSeconds.textContent = ss;
        handHour.style.transform = "translateX(-50%) rotate(" + ((h % 12) * 30 + m * 0.5) + "deg)";
        handMinute.style.transform = "translateX(-50%) rotate(" + (m * 6 + s * 0.1) + "deg)";
        handSecond.style.transform = "translateX(-50%) rotate(" + (s * 6 + ms * 0.006) + "deg)";

        // 翻页式
        flipCards[0].setValue(hh);
        flipCards[1].setValue(mm);
        flipCards[2].setValue(ss);

        // 卡通式
        for (var j = 0; j < 6; j++) {
            var cd = cartoonDigits[j];
            if (cd.textContent !== chars[j]) {
                cd.textContent = chars[j];
                cd.classList.remove("pop");
                void cd.offsetWidth;
                cd.classList.add("pop");
            }
        }

        // 数字式
        for (var k = 0; k < 6; k++) {
            if (segLast[k] !== chars[k]) {
                segLast[k] = chars[k];
                setSeg(segDigits[k], chars[k]);
            }
        }
        for (var ci = 0; ci < segColons.length; ci++) {
            segColons[ci].classList.toggle("is-off", s % 2 === 1);
        }

        // 复古翻页式
        retroCards[0].setValue(hh);
        retroCards[1].setValue(mm);
        retroCards[2].setValue(ss);
    }

    function tick() {
        render();
        window.requestAnimationFrame(tick);
    }

    var STYLE_ORDER = ["minimal", "flip", "cartoon", "digital", "retro"];

    function setStyle(name) {
        document.body.setAttribute("data-style", name);
        var btns = document.querySelectorAll(".style-btn");
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle("is-active", btns[i].getAttribute("data-style") === name);
        }
        syncColorsToStyle(name);
        render();
    }

    function switchStyle(dir) {
        var cur = document.body.getAttribute("data-style");
        var idx = STYLE_ORDER.indexOf(cur);
        if (idx === -1) {
            idx = 0;
        }
        var next = (idx + dir + STYLE_ORDER.length) % STYLE_ORDER.length;
        setStyle(STYLE_ORDER[next]);
    }

    var styleBtns = document.querySelectorAll(".style-btn");
    for (var b = 0; b < styleBtns.length; b++) {
        styleBtns[b].addEventListener("click", function () {
            setStyle(this.getAttribute("data-style"));
        });
    }

    // ---------- 设置菜单 ----------
    var STYLE_DEFAULTS = {
        minimal: { bg: "#0b0c0f", card: "#2b2d30", fg: "#f2f3f5" },
        flip: { bg: "#000000", card: "#2b2d30", fg: "#ffffff" },
        cartoon: { bg: "#ffd6e0", card: "#ff6b6b", fg: "#ffffff" },
        digital: { bg: "#040608", card: "#15222b", fg: "#3be08a" },
        retro: { bg: "#20130a", card: "#f8eeda", fg: "#2b1d10" }
    };

    var menu = document.getElementById("settingsMenu");
    var sizeRange = document.getElementById("sizeRange");
    var sizeValue = document.getElementById("sizeValue");
    var bgColor = document.getElementById("bgColor");
    var cardColor = document.getElementById("cardColor");
    var digitColor = document.getElementById("digitColor");
    var menuClose = document.getElementById("menuClose");
    var resetBtn = document.getElementById("resetSettings");

    function applyScale(v) {
        document.documentElement.style.setProperty("--scale", v);
    }

    function applyColor(prop, val) {
        document.documentElement.style.setProperty(prop, val);
    }

    function clearColors() {
        document.documentElement.style.removeProperty("--app-bg");
        document.documentElement.style.removeProperty("--app-card");
        document.documentElement.style.removeProperty("--app-fg");
    }

    function syncColorsToStyle(name) {
        var d = STYLE_DEFAULTS[name] || STYLE_DEFAULTS.minimal;
        bgColor.value = d.bg;
        cardColor.value = d.card;
        digitColor.value = d.fg;
        clearColors();
    }

    function openMenu() {
        menu.classList.add("is-open");
        menu.setAttribute("aria-hidden", "false");
        document.body.classList.add("menu-open");
    }

    function closeMenu() {
        menu.classList.remove("is-open");
        menu.setAttribute("aria-hidden", "true");
        document.body.classList.remove("menu-open");
    }

    // 单击 / 双击冲突处理：单击切换 12/24 小时制，双击打开设置菜单。
    // 通过时间戳自定义双击检测，避免依赖浏览器的 dblclick 事件与单击定时器之间的竞态。
    var clickTimer = null;
    var lastTapTime = 0;
    var DOUBLE_TAP_MS = 350;
    var views = document.querySelector(".views");

    views.addEventListener("click", function () {
        // 滑动切换主题后，浏览器会补发一次 click，这里将其吞掉，避免误切换 12/24 小时制
        if (suppressClick) {
            suppressClick = false;
            return;
        }
        // 菜单已打开时，点击时钟区域仅关闭菜单，不切换 12/24 小时制
        if (menu.classList.contains("is-open")) {
            closeMenu();
            return;
        }

        var now = Date.now();
        if (lastTapTime && now - lastTapTime < DOUBLE_TAP_MS) {
            // 双击：取消待执行的单击切换，打开设置菜单
            if (clickTimer !== null) {
                window.clearTimeout(clickTimer);
                clickTimer = null;
            }
            lastTapTime = 0;
            openMenu();
            return;
        }

        lastTapTime = now;
        if (clickTimer !== null) {
            window.clearTimeout(clickTimer);
        }
        clickTimer = window.setTimeout(function () {
            use24h = !use24h;
            render();
            clickTimer = null;
            lastTapTime = 0;
        }, DOUBLE_TAP_MS);
    });

    // 左右滑动切换样式：在钟面区域水平滑动，切换上一个/下一个主题。
    // 用 Pointer Events 统一处理触摸与鼠标，配合 .views 上的 touch-action: pan-y，
    // 避免浏览器把横向手势当成滚动吞掉导致滑动失灵。
    var swipeStartX = 0;
    var swipeStartY = 0;
    var swipeActive = false;
    var SWIPE_MIN_DIST = 60;
    var suppressClick = false;

    views.addEventListener("pointerdown", function (e) {
        suppressClick = false;
        if (menu.classList.contains("is-open")) {
            return;
        }
        // 鼠标只响应左键拖动
        if (e.pointerType === "mouse" && e.button !== 0) {
            return;
        }
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
        swipeActive = true;
        if (views.setPointerCapture) {
            views.setPointerCapture(e.pointerId);
        }
    });

    views.addEventListener("pointerup", function (e) {
        if (!swipeActive || menu.classList.contains("is-open")) {
            swipeActive = false;
            return;
        }
        swipeActive = false;
        var dx = e.clientX - swipeStartX;
        var dy = e.clientY - swipeStartY;
        // 距离不足或更偏向竖直方向时，视为滚动而非滑动切换
        if (Math.abs(dx) < SWIPE_MIN_DIST || Math.abs(dx) <= Math.abs(dy)) {
            return;
        }
        suppressClick = true;
        switchStyle(dx < 0 ? 1 : -1);
    });

    views.addEventListener("pointercancel", function () {
        swipeActive = false;
    });

    menuClose.addEventListener("click", closeMenu);

    sizeRange.addEventListener("input", function () {
        var v = parseFloat(sizeRange.value);
        applyScale(v);
        sizeValue.textContent = Math.round(v * 100) + "%";
    });

    bgColor.addEventListener("input", function () {
        applyColor("--app-bg", bgColor.value);
    });

    cardColor.addEventListener("input", function () {
        applyColor("--app-card", cardColor.value);
    });

    digitColor.addEventListener("input", function () {
        applyColor("--app-fg", digitColor.value);
    });

    resetBtn.addEventListener("click", function () {
        sizeRange.value = "1";
        applyScale(1);
        sizeValue.textContent = "100%";
        syncColorsToStyle(document.body.getAttribute("data-style"));
    });

    // ---------- 音效（Web Audio 合成提示音，无需音频文件） ----------
    var audioCtx = null;

    function ensureAudio() {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === "suspended") audioCtx.resume();
    }

    function beep(freq, duration, delay, type) {
        ensureAudio();
        if (!audioCtx) return;
        var t = audioCtx.currentTime + (delay || 0);
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = type || "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.3, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.03);
    }

    // ---------- 主题特色音效 ----------
    // 各主题在时间数字变化（每秒）时播放仿真音效，与主题风格匹配。
    var soundEnabled = true;
    var soundSwitch = document.getElementById("soundSwitch");
    var lastTickSecond = -1;
    var tickToggle = false;

    // 白噪声缓冲：用于合成仿真打击/摩擦类音效（滴答、翻页、机械声）
    var noiseBuffer = null;

    function ensureNoiseBuffer() {
        if (noiseBuffer || !audioCtx) return;
        var len = Math.floor(audioCtx.sampleRate * 0.3);
        noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        var data = noiseBuffer.getChannelData(0);
        for (var i = 0; i < len; i++) {
            data[i] = Math.random() * 2 - 1;
        }
    }

    // 短促的滤波噪声“咔哒/摩擦”声
    function noiseClick(t, freq, duration, q, level) {
        ensureNoiseBuffer();
        if (!noiseBuffer) return;
        var src = audioCtx.createBufferSource();
        src.buffer = noiseBuffer;
        var filter = audioCtx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = freq;
        filter.Q.value = q || 4;
        var gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(level || 0.4, t + 0.004);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(t);
        src.stop(t + duration + 0.05);
    }

    // 滤波噪声扫频：模拟“唰”的翻页/掠过声
    function noiseSweep(t, startFreq, endFreq, duration, q, level) {
        ensureNoiseBuffer();
        if (!noiseBuffer) return;
        var src = audioCtx.createBufferSource();
        src.buffer = noiseBuffer;
        var filter = audioCtx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.value = q || 2;
        filter.frequency.setValueAtTime(startFreq, t);
        filter.frequency.exponentialRampToValueAtTime(endFreq, t + duration);
        var gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(level || 0.4, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        src.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        src.start(t);
        src.stop(t + duration + 0.05);
    }

    // 短促的共振“叮”声
    function ping(t, freq, duration, level) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(level || 0.25, t + 0.003);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.03);
    }

    // 可爱“嘟嘟”音：短促圆润的正弦“嘟”声，用于卡通主题
    function toot(t, freq, duration, level) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(level || 0.3, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + duration + 0.03);
    }

    // 是否有工具面板（计时器/秒表/闹钟/闹钟响铃）处于打开状态
    function isAnyToolOpen() {
        return !!document.querySelector(".tool.is-open");
    }

    function playThemeSound(name) {
        if (!soundEnabled) return;
        ensureAudio();
        ensureNoiseBuffer();
        if (!audioCtx) return;
        var t = audioCtx.currentTime;
        if (name === "minimal") {
            // 简约：仿真机械钟“滴答”声（滴/答交替）
            tickToggle = !tickToggle;
            var tickFreq = tickToggle ? 3600 : 2400;
            var tickPing = tickToggle ? 5200 : 3400;
            noiseClick(t, tickFreq, 0.02, 8, 0.5);
            ping(t, tickPing, 0.03, 0.2);
        } else if (name === "flip") {
            // 翻页：纸张翻动的“唰”声
            noiseSweep(t, 3200, 1400, 0.06, 2, 0.4);
            noiseClick(t + 0.04, 1800, 0.03, 3, 0.3);
        } else if (name === "cartoon") {
            // 卡通：可爱的“嘟嘟”双音（两次轻柔上扬的嘟声）
            toot(t, 430, 0.1, 0.28);
            toot(t + 0.11, 540, 0.12, 0.28);
        } else if (name === "digital") {
            // 数字：电子数码蜂鸣
            beep(1350, 0.05, 0, "square");
        } else if (name === "retro") {
            // 复古：老式翻牌钟机械“咔哒”声
            noiseClick(t, 800, 0.025, 4, 0.45);
            ping(t, 480, 0.05, 0.25);
        }
    }

    if (soundSwitch) {
        soundSwitch.addEventListener("click", function () {
            ensureAudio();
            soundEnabled = !soundEnabled;
            soundSwitch.classList.toggle("is-on", soundEnabled);
            soundSwitch.setAttribute("aria-checked", soundEnabled ? "true" : "false");
            if (soundEnabled) {
                playThemeSound(document.body.getAttribute("data-style"));
            }
        });
    }

    // ---------- 工具面板开关 ----------
    var toolBtns = document.querySelectorAll("[data-tool]");
    var closeToolBtns = document.querySelectorAll("[data-close-tool]");

    function openTool(name) {
        ensureAudio();
        closeMenu();
        // 先关闭当前已打开的工具（含响铃），确保新工具能正确显示
        closeTool();
        var tool = document.getElementById(name + "Tool");
        if (tool) {
            tool.classList.add("is-open");
            tool.setAttribute("aria-hidden", "false");
        }
        if (name === "timer") renderTimer();
        if (name === "stopwatch") renderStopwatch();
        if (name === "alarm") renderAlarm();
    }

    function closeTool() {
        // 排除响铃层：闹钟响铃未停止前不能被其它工具打开操作关闭，
        // 否则响铃面板消失但提示音仍在循环，用户将无法找到“停止”按钮。
        var open = document.querySelectorAll(".tool.is-open:not(#alarmRing)");
        for (var i = 0; i < open.length; i++) {
            open[i].classList.remove("is-open");
            open[i].setAttribute("aria-hidden", "true");
        }
    }

    for (var ti = 0; ti < toolBtns.length; ti++) {
        toolBtns[ti].addEventListener("click", function () {
            openTool(this.getAttribute("data-tool"));
        });
    }

    for (var bi = 0; bi < closeToolBtns.length; bi++) {
        closeToolBtns[bi].addEventListener("click", closeTool);
    }

    // ---------- 主题化时间组件（计时器/秒表/闹钟的时间显示与设置） ----------
    // 每个时间字段（时/分/秒/百分秒）在五种主题下各渲染一份视图，由 CSS 的
    // body[data-style] 决定当前显示哪一份；上下拖动或滚动可调整数值。
    var TC_THEMES = ["minimal", "flip", "cartoon", "digital", "retro"];

    function makeTcDigit(theme, digitIndex) {
        if (theme === "minimal") {
            var m = document.createElement("span");
            m.className = "tc-min-digit";
            return m;
        }
        if (theme === "flip" || theme === "retro") {
            return createFlipCard();
        }
        if (theme === "cartoon") {
            var c = document.createElement("span");
            c.className = "cartoon-digit c" + (digitIndex % 6);
            return c;
        }
        // digital：七段数码管
        var coords = [
            [16, 0, 68, 16], [84, 16, 16, 66], [84, 98, 16, 66],
            [16, 164, 68, 16], [0, 98, 16, 66], [0, 16, 16, 66], [16, 82, 68, 16]
        ];
        var svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 100 180");
        svg.setAttribute("class", "seg-digit");
        svg.setAttribute("aria-hidden", "true");
        var rects = [];
        for (var i = 0; i < 7; i++) {
            var r = document.createElementNS(NS, "rect");
            r.setAttribute("x", coords[i][0]);
            r.setAttribute("y", coords[i][1]);
            r.setAttribute("width", coords[i][2]);
            r.setAttribute("height", coords[i][3]);
            r.setAttribute("rx", "4");
            r.classList.add("seg");
            svg.appendChild(r);
            rects.push(r);
        }
        return { svg: svg, rects: rects };
    }

    function makeTcSep(theme, sep) {
        if (theme === "minimal") {
            var s = document.createElement("span");
            s.className = "tc-sep";
            s.textContent = sep;
            return s;
        }
        if (sep === ".") {
            var dot = document.createElement("span");
            dot.className = "tc-sep--dot";
            dot.textContent = ".";
            return dot;
        }
        if (theme === "flip" || theme === "retro") {
            var fc = document.createElement("div");
            fc.className = "flip-colon";
            return fc;
        }
        if (theme === "cartoon") {
            var cc = document.createElement("span");
            cc.className = "cartoon-colon";
            return cc;
        }
        var sc = document.createElement("div");
        sc.className = "seg-colon";
        return sc;
    }

    function buildToolClock(container, fields, editable, onChange) {
        // fields: [{ key, count, len, sep }]
        var values = {};
        var fieldInfo = {};
        var views = {};
        var digitCursor = 0;

        fields.forEach(function (f) {
            values[f.key] = 0;
            fieldInfo[f.key] = f;
        });

        TC_THEMES.forEach(function (theme) {
            var view = document.createElement("div");
            view.className = "tc-view tc-view--" + theme;
            if (theme === "retro") view.classList.add("flip-clock--retro");
            var fmap = {};
            fields.forEach(function (f, fi) {
                if (fi > 0) {
                    view.appendChild(makeTcSep(theme, f.sep));
                }
                var fieldEl = document.createElement("div");
                fieldEl.className = "tc-field";
                fieldEl.setAttribute("data-key", f.key);
                var digits = [];
                for (var i = 0; i < f.len; i++) {
                    var d = makeTcDigit(theme, digitCursor);
                    digitCursor++;
                    digits.push(d);
                    fieldEl.appendChild(d.svg || d.root || d);
                }
                view.appendChild(fieldEl);
                fmap[f.key] = { el: fieldEl, digits: digits };
            });
            views[theme] = fmap;
            container.appendChild(view);
        });

        function render() {
            TC_THEMES.forEach(function (theme) {
                var fmap = views[theme];
                fields.forEach(function (f) {
                    var str = pad(values[f.key], f.len);
                    var digits = fmap[f.key].digits;
                    for (var i = 0; i < digits.length; i++) {
                        var ch = str.charAt(i);
                        var d = digits[i];
                        if (theme === "flip" || theme === "retro") {
                            d.setValue(ch);
                        } else if (theme === "digital") {
                            setSeg(d, ch);
                        } else {
                            if (d.textContent !== ch) {
                                d.textContent = ch;
                                if (theme === "cartoon") {
                                    d.classList.remove("pop");
                                    void d.offsetWidth;
                                    d.classList.add("pop");
                                }
                            }
                        }
                    }
                });
            });
        }

        function clamp(key, v) {
            var f = fieldInfo[key];
            if (v < 0) v = 0;
            if (v >= f.count) v = f.count - 1;
            return v;
        }

        function set(key, v) {
            v = clamp(key, v);
            if (values[key] !== v) {
                values[key] = v;
                render();
                return true;
            }
            return false;
        }

        function setValues(obj) {
            var changed = false;
            fields.forEach(function (f) {
                if (obj[f.key] !== undefined) {
                    var v = clamp(f.key, obj[f.key]);
                    if (values[f.key] !== v) {
                        values[f.key] = v;
                        changed = true;
                    }
                }
            });
            if (changed) render();
        }

        function setLocked(l) {
            container.classList.toggle("is-locked", l);
        }

        // 交互：上下拖动或滚轮调整；同一字段在各主题视图各有一份，全部绑定
        if (editable) {
            container.classList.add("is-editable");
            TC_THEMES.forEach(function (theme) {
                var fmap = views[theme];
                fields.forEach(function (f) {
                    var fieldEl = fmap[f.key].el;
                    var key = f.key;
                    var startY = 0;
                    var startVal = 0;
                    var active = false;
                    var moved = false;

                    fieldEl.addEventListener("wheel", function (e) {
                        if (container.classList.contains("is-locked")) return;
                        e.preventDefault();
                        var step = e.deltaY < 0 ? 1 : -1;
                        if (set(key, values[key] + step) && onChange) {
                            onChange(key, values[key]);
                        }
                    }, { passive: false });

                    fieldEl.addEventListener("pointerdown", function (e) {
                        if (container.classList.contains("is-locked")) return;
                        if (e.pointerType === "mouse" && e.button !== 0) return;
                        active = true;
                        moved = false;
                        startY = e.clientY;
                        startVal = values[key];
                        if (fieldEl.setPointerCapture) fieldEl.setPointerCapture(e.pointerId);
                        e.preventDefault();
                    });

                    fieldEl.addEventListener("pointermove", function (e) {
                        if (!active || container.classList.contains("is-locked")) return;
                        var dy = startY - e.clientY;
                        if (Math.abs(dy) > 5) moved = true;
                        var v = startVal + Math.round(dy / 40);
                        if (set(key, v) && onChange) {
                            onChange(key, values[key]);
                        }
                    });

                    fieldEl.addEventListener("pointerup", function (e) {
                        if (!active) return;
                        active = false;
                        if (!moved) {
                            if (set(key, values[key] + 1) && onChange) {
                                onChange(key, values[key]);
                            }
                        }
                        if (fieldEl.hasPointerCapture && fieldEl.hasPointerCapture(e.pointerId)) {
                            fieldEl.releasePointerCapture(e.pointerId);
                        }
                    });

                    fieldEl.addEventListener("pointercancel", function () {
                        active = false;
                    });
                });
            });
        }

        render();
        return {
            values: values,
            set: set,
            setValues: setValues,
            render: render,
            setLocked: setLocked
        };
    }

    // ---------- 计时器 ----------
    var timerTool = document.getElementById("timerTool");
    var timerToggle = document.getElementById("timerToggle");
    var timerReset = document.getElementById("timerReset");

    var timerClockEl = document.getElementById("timerClock");
    var timerClock;

    var timerTotal = 300;   // 秒，默认 5 分钟
    var timerRemaining = timerTotal;
    var timerRunning = false;
    var timerDoneFlag = false;
    var timerEndAt = 0;
    var timerInterval = null;
    var timerAlarmLoop = null;
    var lastTimerSecond = -1;

    function renderTimer() {
        timerToggle.textContent = timerDoneFlag ? "停止" : (timerRunning ? "暂停" : "开始");
        timerClock.setLocked(timerRunning || timerDoneFlag);
        // 运行中/结束时，数字跟随剩余时间（结束时归零）
        if (timerRunning || timerDoneFlag) {
            var h = timerDoneFlag ? 0 : Math.floor(timerRemaining / 3600);
            var m = timerDoneFlag ? 0 : Math.floor((timerRemaining % 3600) / 60);
            var s = timerDoneFlag ? 0 : timerRemaining % 60;
            timerClock.setValues({ hour: h, minute: m, second: s });
        }
    }

    function stopTimerAlarm() {
        if (timerAlarmLoop) {
            window.clearInterval(timerAlarmLoop);
            timerAlarmLoop = null;
        }
    }

    function timerFinished() {
        timerRunning = false;
        timerDoneFlag = true;
        timerRemaining = 0;
        window.clearInterval(timerInterval);
        timerInterval = null;
        renderTimer();
        timerClockEl.classList.add("is-done");
        if (!timerTool.classList.contains("is-open")) openTool("timer");
        ensureAudio();
        stopTimerAlarm();
        function chime() {
            beep(880, 0.16);
            beep(1100, 0.16, 0.2);
            beep(1320, 0.22, 0.4);
        }
        chime();
        timerAlarmLoop = window.setInterval(chime, 1600);
    }

    function timerTick() {
        var left = Math.round((timerEndAt - Date.now()) / 1000);
        if (left <= 0) {
            timerFinished();
            return;
        }
        if (left !== lastTimerSecond) {
            lastTimerSecond = left;
            if (timerTool.classList.contains("is-open")) {
                playThemeSound(document.body.getAttribute("data-style"));
            }
        }
        timerRemaining = left;
        renderTimer();
    }

    function startTimer() {
        ensureAudio();
        if (timerRemaining <= 0) {
            timerRemaining = timerTotal;
        }
        timerDoneFlag = false;
        timerClockEl.classList.remove("is-done");
        stopTimerAlarm();
        timerEndAt = Date.now() + timerRemaining * 1000;
        timerRunning = true;
        lastTimerSecond = -1;
        window.clearInterval(timerInterval);
        timerInterval = window.setInterval(timerTick, 200);
        renderTimer();
    }

    function pauseTimer() {
        timerRunning = false;
        window.clearInterval(timerInterval);
        timerInterval = null;
        timerRemaining = Math.max(0, Math.round((timerEndAt - Date.now()) / 1000));
        renderTimer();
    }

    function resetTimer() {
        timerRunning = false;
        timerDoneFlag = false;
        window.clearInterval(timerInterval);
        timerInterval = null;
        stopTimerAlarm();
        timerRemaining = timerTotal;
        timerClockEl.classList.remove("is-done");
        timerClock.setValues({
            hour: Math.floor(timerTotal / 3600),
            minute: Math.floor((timerTotal % 3600) / 60),
            second: timerTotal % 60
        });
        renderTimer();
    }

    timerToggle.addEventListener("click", function () {
        ensureAudio();
        if (timerDoneFlag) resetTimer();
        else if (timerRunning) pauseTimer();
        else startTimer();
    });

    timerReset.addEventListener("click", function () {
        ensureAudio();
        resetTimer();
    });

    function syncTimerFromClock() {
        timerTotal = timerClock.values.hour * 3600 + timerClock.values.minute * 60 + timerClock.values.second;
        timerRemaining = timerTotal;
        timerDoneFlag = false;
        timerClockEl.classList.remove("is-done");
        stopTimerAlarm();
    }

    timerClock = buildToolClock(timerClockEl, [
        { key: "hour", count: 100, len: 2, sep: null },
        { key: "minute", count: 60, len: 2, sep: ":" },
        { key: "second", count: 60, len: 2, sep: ":" }
    ], true, syncTimerFromClock);

    function setTimerTotal(secs) {
        if (timerRunning || timerDoneFlag) return;
        timerClock.setValues({
            hour: Math.floor(secs / 3600),
            minute: Math.floor((secs % 3600) / 60),
            second: secs % 60
        });
        timerTotal = secs;
        timerRemaining = secs;
        timerDoneFlag = false;
        timerClockEl.classList.remove("is-done");
        stopTimerAlarm();
        renderTimer();
    }

    var timerPresetBtns = document.querySelectorAll("[data-timer-preset]");
    for (var tp = 0; tp < timerPresetBtns.length; tp++) {
        timerPresetBtns[tp].addEventListener("click", function () {
            if (timerRunning || timerDoneFlag) return;
            ensureAudio();
            setTimerTotal(parseInt(this.getAttribute("data-timer-preset"), 10));
        });
    }

    // 初始时间：00:05:00
    setTimerTotal(300);

    // ---------- 秒表 ----------
    var stopwatchTool = document.getElementById("stopwatchTool");
    var stopwatchClockEl = document.getElementById("stopwatchClock");
    var stopwatchClock;
    var stopwatchToggle = document.getElementById("stopwatchToggle");
    var stopwatchLap = document.getElementById("stopwatchLap");
    var stopwatchReset = document.getElementById("stopwatchReset");
    var lapList = document.getElementById("lapList");

    var swRunning = false;
    var swElapsed = 0;
    var swStartAt = 0;
    var swInterval = null;
    var lastSwSecond = -1;

    function fmtStopwatch(ms) {
        return pad(Math.floor(ms / 60000)) + ":" +
            pad(Math.floor((ms % 60000) / 1000)) + "." +
            pad(Math.floor((ms % 1000) / 10));
    }

    function renderStopwatch() {
        var m = Math.floor(swElapsed / 60000);
        var s = Math.floor((swElapsed % 60000) / 1000);
        var cs = Math.floor((swElapsed % 1000) / 10);
        stopwatchClock.setValues({ minute: m, second: s, centi: cs });
        stopwatchToggle.textContent = swRunning ? "停止" : "开始";
        stopwatchLap.disabled = !swRunning;
    }

    function startStopwatch() {
        ensureAudio();
        swStartAt = Date.now() - swElapsed;
        swRunning = true;
        lastSwSecond = -1;
        window.clearInterval(swInterval);
        swInterval = window.setInterval(function () {
            swElapsed = Date.now() - swStartAt;
            var sec = Math.floor(swElapsed / 1000);
            if (sec !== lastSwSecond) {
                lastSwSecond = sec;
                if (stopwatchTool.classList.contains("is-open")) {
                    playThemeSound(document.body.getAttribute("data-style"));
                }
            }
            renderStopwatch();
        }, 33);
        renderStopwatch();
    }

    function stopStopwatch() {
        swRunning = false;
        window.clearInterval(swInterval);
        swInterval = null;
        swElapsed = Date.now() - swStartAt;
        renderStopwatch();
    }

    function resetStopwatch() {
        stopStopwatch();
        swElapsed = 0;
        lapList.innerHTML = "";
        renderStopwatch();
    }

    stopwatchClock = buildToolClock(stopwatchClockEl, [
        { key: "minute", count: 100, len: 2, sep: null },
        { key: "second", count: 60, len: 2, sep: ":" },
        { key: "centi", count: 100, len: 2, sep: "." }
    ], false, null);
    renderStopwatch();

    stopwatchToggle.addEventListener("click", function () {
        ensureAudio();
        if (swRunning) stopStopwatch();
        else startStopwatch();
    });

    stopwatchLap.addEventListener("click", function () {
        if (!swRunning) return;
        ensureAudio();
        var li = document.createElement("li");
        li.className = "lap-item";
        li.innerHTML = "<span>计次 " + (lapList.children.length + 1) + "</span><span>" + fmtStopwatch(swElapsed) + "</span>";
        lapList.insertBefore(li, lapList.firstChild);
    });

    stopwatchReset.addEventListener("click", function () {
        ensureAudio();
        resetStopwatch();
    });

    // ---------- 闹钟 ----------
    var alarmTool = document.getElementById("alarmTool");
    var alarmSwitch = document.getElementById("alarmSwitch");
    var alarmState = document.getElementById("alarmState");
    var alarmRing = document.getElementById("alarmRing");
    var alarmRingTime = document.getElementById("alarmRingTime");
    var alarmDismiss = document.getElementById("alarmDismiss");

    var alarmHour = 7;
    var alarmMinute = 0;
    var alarmEnabled = false;
    var alarmLoop = null;
    var lastAlarmKey = null;

    function fmtAlarm() {
        return pad(alarmHour) + ":" + pad(alarmMinute);
    }

    function renderAlarm() {
        alarmSwitch.classList.toggle("is-on", alarmEnabled);
        alarmSwitch.setAttribute("aria-checked", alarmEnabled ? "true" : "false");
        alarmState.textContent = alarmEnabled ? "已启用" : "未启用";
    }

    function stopAlarmLoop() {
        if (alarmLoop) {
            window.clearInterval(alarmLoop);
            alarmLoop = null;
        }
    }

    function ringAlarm() {
        ensureAudio();
        alarmRingTime.textContent = fmtAlarm();
        alarmRing.classList.add("is-open");
        alarmRing.setAttribute("aria-hidden", "false");
        stopAlarmLoop();
        function ring() {
            beep(880, 0.16);
            beep(880, 0.16, 0.22);
            beep(880, 0.16, 0.44);
        }
        ring();
        alarmLoop = window.setInterval(ring, 1300);
    }

    function dismissAlarm() {
        ensureAudio();
        stopAlarmLoop();
        alarmRing.classList.remove("is-open");
        alarmRing.setAttribute("aria-hidden", "true");
        alarmEnabled = false;
        lastAlarmKey = null;
        renderAlarm();
    }

    alarmSwitch.addEventListener("click", function () {
        ensureAudio();
        alarmEnabled = !alarmEnabled;
        lastAlarmKey = null;
        renderAlarm();
    });

    alarmDismiss.addEventListener("click", dismissAlarm);

    var alarmClockEl = document.getElementById("alarmClock");

    function syncAlarmFromClock() {
        alarmHour = alarmClock.values.hour;
        alarmMinute = alarmClock.values.minute;
    }

    var alarmClock = buildToolClock(alarmClockEl, [
        { key: "hour", count: 24, len: 2, sep: null },
        { key: "minute", count: 60, len: 2, sep: ":" }
    ], true, syncAlarmFromClock);

    // 初始时间：07:00
    alarmClock.setValues({ hour: 7, minute: 0 });

    // 每秒检测一次闹钟是否到点
    window.setInterval(function () {
        if (!alarmEnabled) return;
        var now = new Date();
        var key = now.getHours() + ":" + now.getMinutes();
        if (now.getHours() === alarmHour && now.getMinutes() === alarmMinute && key !== lastAlarmKey) {
            lastAlarmKey = key;
            ringAlarm();
        }
    }, 1000);

    // ---------- 工具面板手势：双击唤起菜单、左右滑动切换主题 ----------
    function setupToolGestures(tool) {
        var lastTap = 0;
        var startX = 0;
        var startY = 0;
        var active = false;
        var suppressClick = false;

        tool.addEventListener("click", function (e) {
            // 滑动切换主题后补发的 click 不参与双击检测
            if (suppressClick) {
                suppressClick = false;
                return;
            }
            // 点击交互控件（按钮、开关、时间字段）时不参与双击检测
            if (e.target.closest("button, .tc-field")) return;
            if (menu.classList.contains("is-open")) {
                closeMenu();
                return;
            }
            var now = Date.now();
            if (lastTap && now - lastTap < DOUBLE_TAP_MS) {
                lastTap = 0;
                openMenu();
            } else {
                lastTap = now;
            }
        });

        tool.addEventListener("pointerdown", function (e) {
            suppressClick = false;
            // 排除按钮与时间字段：这两类控件有各自的点击/拖动处理，
            // 若对它们调用 setPointerCapture 会劫持 pointerup/click 的目标，
            // 导致按钮的 click 事件丢失（如“重置/开始/计次/开关”点击无反应）。
            if (e.target.closest("button, .tc-field")) return;
            if (menu.classList.contains("is-open")) return;
            if (e.pointerType === "mouse" && e.button !== 0) return;
            startX = e.clientX;
            startY = e.clientY;
            active = true;
            if (tool.setPointerCapture) tool.setPointerCapture(e.pointerId);
        });

        tool.addEventListener("pointerup", function (e) {
            if (!active || menu.classList.contains("is-open")) {
                active = false;
                return;
            }
            active = false;
            var dx = e.clientX - startX;
            var dy = e.clientY - startY;
            if (Math.abs(dx) < SWIPE_MIN_DIST || Math.abs(dx) <= Math.abs(dy)) return;
            suppressClick = true;
            switchStyle(dx < 0 ? 1 : -1);
        });

        tool.addEventListener("pointercancel", function () {
            active = false;
        });
    }

    setupToolGestures(timerTool);
    setupToolGestures(stopwatchTool);
    setupToolGestures(alarmTool);

    buildFlip();
    buildCartoon();
    buildSeg();
    buildRetro();

    // 初始同步当前样式的颜色与默认大小
    syncColorsToStyle(document.body.getAttribute("data-style"));
    applyScale(1);

    window.requestAnimationFrame(tick);
})();