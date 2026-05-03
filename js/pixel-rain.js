(function () {
  var clamp = Arcade.clamp;
  var measureVp = Arcade.measureVp;
  var pointerInVp = Arcade.pointerInVp;
  var attachPointer = Arcade.attachPointer;

  var catchVp = document.getElementById("vp-catch");
  var catchEntities = document.getElementById("catch-entities");
  var catchBasket = document.getElementById("catch-basket");
  var catchScoreEl = document.getElementById("score-catch");

  var cW = 0;
  var cH = 0;
  var cBasket = 0;
  var cScore = 0;
  var cSpawn = 0;
  var cItems = [];
  var cCombo = 0;
  var cRunning = true;
  var cLast = 0;

  function catchReset() {
    cScore = 0;
    cCombo = 0;
    cItems = [];
    cSpawn = 0;
    cRunning = true;
    catchEntities.textContent = "";
    catchScoreEl.textContent = "SCORE 0";
    catchVp.querySelector(".overlay")?.remove();
  }

  function catchOver() {
    cRunning = false;
    var o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML =
      '<span>OUCH!</span><span>SKULL HIT · SCORE ' +
      cScore +
      '</span><button type="button">TRY AGAIN</button>';
    o.querySelector("button").addEventListener("click", catchReset);
    catchVp.appendChild(o);
  }

  function catchTick(ts) {
    requestAnimationFrame(catchTick);
    var dt = cLast ? Math.min(0.05, (ts - cLast) / 1000) : 0;
    cLast = ts;
    if (cW < 8 || cH < 8 || !cRunning) return;

    var bw = Math.min(96, cW * 0.32);
    var bh = 14;
    var basketCy = cH - 26 + bh / 2;

    if (dt > 0) {
      cSpawn += dt;
      if (cSpawn > 0.55 - Math.min(0.25, cScore / 4000)) {
        cSpawn = 0;
        var bad = Math.random() < 0.22;
        var el = document.createElement("div");
        el.className = "drop " + (bad ? "bad" : "good");
        catchEntities.appendChild(el);
        cItems.push({
          x: 24 + Math.random() * (cW - 48),
          y: -16,
          vy: 90 + Math.random() * 110 + Math.min(80, cScore / 25),
          bad: bad,
          s: bad ? 14 : 11,
          el: el,
        });
      }

      var bxStep = clamp(cBasket, bw / 2 + 6, cW - bw / 2 - 6);

      for (var j = 0; j < cItems.length; j++) {
        cItems[j].y += cItems[j].vy * dt;
      }

      for (var i = cItems.length - 1; i >= 0; i--) {
        var it = cItems[i];
        if (it.y > cH + 20) {
          if (!it.bad) {
            cCombo = 0;
          }
          it.el.remove();
          cItems.splice(i, 1);
          continue;
        }
        if (it.y > cH - 36 && Math.abs(it.x - bxStep) < bw / 2 + it.s) {
          if (it.bad) {
            catchOver();
            break;
          }
          cCombo += 1;
          cScore += 15 + Math.min(50, cCombo * 3);
          catchScoreEl.textContent = "SCORE " + cScore;
          it.el.remove();
          cItems.splice(i, 1);
        }
      }
    }

    var bx = clamp(cBasket, bw / 2 + 6, cW - bw / 2 - 6);
    for (var k = 0; k < cItems.length; k++) {
      var item = cItems[k];
      var base = item.bad ? 14 : 11;
      var sc = item.s / base;
      item.el.style.transform =
        "translate(" +
        item.x +
        "px, " +
        item.y +
        "px) translate(-50%, -50%) scale(" +
        sc +
        ")";
    }

    catchBasket.style.width = bw + "px";
    catchBasket.style.transform =
      "translate(" + bx + "px, " + basketCy + "px) translate(-50%, -50%)";
  }

  function catchResize() {
    var m = measureVp(catchVp);
    cW = m.w;
    cH = m.h;
    cBasket = clamp(cBasket, 40, Math.max(40, cW - 40));
  }

  attachPointer(catchVp, function (e) {
    e.preventDefault();
    var p = pointerInVp(catchVp, e.clientX, e.clientY);
    cBasket = clamp(p.x, 0, cW);
  });

  window.addEventListener("resize", catchResize);
  catchResize();
  catchReset();
  requestAnimationFrame(catchTick);
})();
