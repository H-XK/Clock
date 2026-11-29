(function () {
    "use strict";

    var use24h = true;
    var weekdays = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];

    function pad(n) {
        return String(n).padStart(2, "0");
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

    views.addEventListener("pointerdown", function (e) {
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

    buildFlip();
    buildCartoon();
    buildSeg();
    buildRetro();

    // 初始同步当前样式的颜色与默认大小
    syncColorsToStyle(document.body.getAttribute("data-style"));
    applyScale(1);

    window.requestAnimationFrame(tick);
})();