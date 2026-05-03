(function () {
  var clamp = Arcade.clamp;
  var measureVp = Arcade.measureVp;
  var pointerInVp = Arcade.pointerInVp;
  var attachPointer = Arcade.attachPointer;

  var rallyVp = document.getElementById("vp-rally");
  var rallyPaddle = document.getElementById("rally-paddle");
  var rallyBall = document.getElementById("rally-ball");
  var rallyScoreEl = document.getElementById("score-rally");

  var rW = 0;
  var rH = 0;
  var rPaddleX = 0;
  var rBall = { x: 0, y: 0, vx: 140, vy: -180 };
  var rScore = 0;
  var rLives = 3;
  var rRunning = false;
  var rLast = 0;

  function rallyReset(full) {
    rRunning = true;
    if (full) {
      rScore = 0;
      rLives = 3;
    }
    rPaddleX = rW / 2;
    rBall = {
      x: rW / 2,
      y: rH * 0.55,
      vx: (Math.random() > 0.5 ? 1 : -1) * (110 + Math.random() * 60),
      vy: -150 - Math.random() * 40,
    };
    rallyScoreEl.textContent = "SCORE " + rScore + " · ♥" + rLives;
    rallyVp.querySelector(".overlay")?.remove();
  }

  function rallyGameOver() {
    rRunning = false;
    var o = document.createElement("div");
    o.className = "overlay";
    o.innerHTML =
      "<span>GAME OVER</span><span>SCORE " +
      rScore +
      '</span><button type="button">INSERT COIN</button>';
    o.querySelector("button").addEventListener("click", function () {
      rallyReset(true);
    });
    rallyVp.appendChild(o);
  }

  function rallyTick(ts) {
    requestAnimationFrame(rallyTick);
    var dt = rLast ? Math.min(0.05, (ts - rLast) / 1000) : 0;
    rLast = ts;
    if (rW < 8 || rH < 8 || !rRunning) return;

    var padW = Math.min(100, rW * 0.28);
    var padH = 12;
    var padY = rH - 28;
    var radius = 8;

    if (dt > 0) {
      rBall.x += rBall.vx * dt;
      rBall.y += rBall.vy * dt;

      if (rBall.x < radius) {
        rBall.x = radius;
        rBall.vx *= -1;
      } else if (rBall.x > rW - radius) {
        rBall.x = rW - radius;
        rBall.vx *= -1;
      }
      if (rBall.y < radius) {
        rBall.y = radius;
        rBall.vy *= -1;
      }

      var pxStep = clamp(rPaddleX, padW / 2 + 4, rW - padW / 2 - 4);
      if (
        rBall.vy > 0 &&
        rBall.y + radius >= padY - padH / 2 &&
        rBall.y + radius <= padY + padH &&
        Math.abs(rBall.x - pxStep) < padW / 2 + radius * 0.85
      ) {
        rBall.y = padY - padH / 2 - radius;
        rBall.vy = -Math.abs(rBall.vy) - 8;
        var hit = (rBall.x - pxStep) / (padW / 2);
        rBall.vx += hit * 90;
        rBall.vx = clamp(rBall.vx, -280, 280);
        rScore += 10;
        rallyScoreEl.textContent = "SCORE " + rScore + " · ♥" + rLives;
      }

      if (rBall.y > rH + 20) {
        rLives -= 1;
        rallyScoreEl.textContent = "SCORE " + rScore + " · ♥" + rLives;
        if (rLives <= 0) rallyGameOver();
        else rallyReset(false);
      }
    }

    var px = clamp(rPaddleX, padW / 2 + 4, rW - padW / 2 - 4);
    rallyPaddle.style.width = padW + "px";
    rallyPaddle.style.transform =
      "translate(" + px + "px, " + padY + "px) translate(-50%, -50%)";
    rallyBall.style.transform =
      "translate(" + rBall.x + "px, " + rBall.y + "px) translate(-50%, -50%)";
  }

  function rallyResize() {
    var m = measureVp(rallyVp);
    rW = m.w;
    rH = m.h;
    rPaddleX = clamp(rPaddleX, 40, Math.max(40, rW - 40));
  }

  attachPointer(rallyVp, function (e) {
    e.preventDefault();
    var p = pointerInVp(rallyVp, e.clientX, e.clientY);
    rPaddleX = clamp(p.x, 0, rW);
  });

  window.addEventListener("resize", rallyResize);
  rallyResize();
  rallyReset(true);
  requestAnimationFrame(rallyTick);
})();
