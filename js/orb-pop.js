(function () {
  var measureVp = Arcade.measureVp;
  var pointerInVp = Arcade.pointerInVp;

  var popVp = document.getElementById("vp-pop");
  var popEntities = document.getElementById("pop-entities");
  var popScoreEl = document.getElementById("score-pop");

  var pW = 0;
  var pH = 0;
  var pOrbs = [];
  var pScore = 0;
  var pSpawn = 0;
  var pRunning = true;
  var pLast = 0;

  function popReset() {
    pScore = 0;
    pOrbs = [];
    pSpawn = 0;
    pRunning = true;
    popEntities.textContent = "";
    popScoreEl.textContent = "SCORE 0";
    popVp.querySelector(".overlay")?.remove();
  }

  function popTick(ts) {
    requestAnimationFrame(popTick);
    var dt = pLast ? Math.min(0.05, (ts - pLast) / 1000) : 0;
    pLast = ts;
    if (pW < 8 || pH < 8 || !pRunning) return;

    if (dt > 0) {
      pSpawn += dt;
      var rate = Math.max(0.35, 0.95 - pScore / 2500);
      if (pSpawn > rate) {
        pSpawn = 0;
        var r = 18 + Math.random() * 16;
        var hue = Math.random() > 0.5 ? 110 : 280;
        var el = document.createElement("div");
        el.className = "orb";
        popEntities.appendChild(el);
        pOrbs.push({
          x: r + Math.random() * (pW - 2 * r),
          y: r + Math.random() * (pH - 2 * r - 40),
          r: r,
          t: 0,
          life: 1.1 + Math.random() * 0.5,
          hue: hue,
          el: el,
        });
      }

      for (var i = pOrbs.length - 1; i >= 0; i--) {
        var o = pOrbs[i];
        o.t += dt;
        if (o.t >= o.life) {
          o.el.remove();
          pOrbs.splice(i, 1);
        }
      }
    }

    for (var j = 0; j < pOrbs.length; j++) {
      var orb = pOrbs[j];
      var k = 1 - orb.t / orb.life;
      var rr = orb.r * (0.35 + 0.65 * k);
      var d = rr * 2;
      var glow = 16 * k;
      orb.el.style.width = d + "px";
      orb.el.style.height = d + "px";
      orb.el.style.transform =
        "translate(" + orb.x + "px, " + orb.y + "px) translate(-50%, -50%)";
      orb.el.style.opacity = String(0.3 + 0.55 * k);
      orb.el.style.background =
        "hsla(" + orb.hue + ",90%,55%," + (0.28 + 0.45 * k) + ")";
      orb.el.style.borderColor =
        "rgba(255,255,255," + (0.15 + 0.35 * k) + ")";
      orb.el.style.boxShadow =
        "0 0 " + glow + "px hsl(" + orb.hue + ",90%,55%)";
    }
  }

  function popHit(clientX, clientY) {
    if (!pRunning) return;
    var p = pointerInVp(popVp, clientX, clientY);
    for (var i = pOrbs.length - 1; i >= 0; i--) {
      var o = pOrbs[i];
      var k = 1 - o.t / o.life;
      var rr = o.r * (0.35 + 0.65 * k);
      var dx = p.x - o.x;
      var dy = p.y - o.y;
      if (dx * dx + dy * dy <= rr * rr) {
        var bonus = Math.ceil(10 + 40 * k);
        pScore += bonus;
        popScoreEl.textContent = "SCORE " + pScore;
        o.el.remove();
        pOrbs.splice(i, 1);
        return;
      }
    }
  }

  function popResize() {
    var m = measureVp(popVp);
    pW = m.w;
    pH = m.h;
  }

  popVp.addEventListener(
    "pointerdown",
    function (e) {
      e.preventDefault();
      popHit(e.clientX, e.clientY);
    },
    { passive: false }
  );

  window.addEventListener("resize", popResize);
  popResize();
  popReset();
  requestAnimationFrame(popTick);
})();
