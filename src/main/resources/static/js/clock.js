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
    function createFlipCard() {
        var root = document.createElement("div");
        root.className = "flip-card";

        var topHalf = document.createElement("div");
        topHalf.className = "flip-card__half flip-card__top";
        var bottomHalf = document.createElement("div");
        bottomHalf.className = "flip-card__half flip-card__bottom";
        var flipHalf = document.createElement("div");
        flipHalf.className = "flip-card__half flip-card__flip";

        var topNum = document.createElement("span");
        topNum.className = "flip-card__num";
        var bottomNum = document.createElement("span");
        bottomNum.className = "flip-card__num";
        var flipNum = document.createElement("span");
        flipNum.className = "flip-card__num";

        topHalf.appendChild(topNum);
        bottomHalf.appendChild(bottomNum);
        flipHalf.appendChild(flipNum);

        root.appendChild(topHalf);
        root.appendChild(bottomHalf);
        root.appendChild(flipHalf);

        var card = {
            root: root,
            top: topNum,
            bottom: bottomNum,
            flip: flipNum,
            value: null,
            busy: false
        };

        var bottomTimer = null;
        var finishTimer = null;

        function clearTimers() {
            if (bottomTimer !== null) {
                window.clearTimeout(bottomTimer);
                bottomTimer = null;
            }
            if (finishTimer !== null) {
                window.clearTimeout(finishTimer);
                finishTimer = null;
            }
        }

        function endFlip() {
            flipHalf.removeEventListener("transitionend", endFlip);
            if (finishTimer !== null) {
                window.clearTimeout(finishTimer);
                finishTimer = null;
            }
            flipHalf.classList.remove("is-flipping");
            card.flip.textContent = card.value;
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
                card.flip.textContent = v;
                return;
            }
            if (card.busy) {
                flipHalf.removeEventListener("transitionend", endFlip);
                flipHalf.classList.remove("is-flipping");
                clearTimers();
            }
            var oldVal = card.value;
            card.value = v;
            card.busy = true;

            card.flip.textContent = oldVal;
            flipHalf.classList.remove("is-flipping");
            void flipHalf.offsetWidth;
            card.top.textContent = v;
            card.bottom.textContent = oldVal;
            flipHalf.addEventListener("transitionend", endFlip);
            flipHalf.classList.add("is-flipping");

            bottomTimer = window.setTimeout(function () {
                card.bottom.textContent = v;
                bottomTimer = null;
            }, 250);

            // 兜底：视图隐藏（display:none）或动画被禁用时 transitionend 不会触发，
            // 用定时器确保翻页动画一定结束，避免卡片卡在半翻转状态。
            finishTimer = window.setTimeout(endFlip, 700);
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

    function setStyle(name) {
        document.body.setAttribute("data-style", name);
        var btns = document.querySelectorAll(".style-btn");
        for (var i = 0; i < btns.length; i++) {
            btns[i].classList.toggle("is-active", btns[i].getAttribute("data-style") === name);
        }
        render();
    }

    var styleBtns = document.querySelectorAll(".style-btn");
    for (var b = 0; b < styleBtns.length; b++) {
        styleBtns[b].addEventListener("click", function () {
            setStyle(this.getAttribute("data-style"));
        });
    }

    document.querySelector(".views").addEventListener("click", function () {
        use24h = !use24h;
        render();
    });

    buildFlip();
    buildCartoon();
    buildSeg();
    buildRetro();
    window.requestAnimationFrame(tick);
})();