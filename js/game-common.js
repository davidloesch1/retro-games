(function () {
  window.Arcade = {
    clamp: function (v, a, b) {
      return Math.max(a, Math.min(b, v));
    },
    measureVp: function (vp) {
      return { w: vp.clientWidth, h: vp.clientHeight };
    },
    pointerInVp: function (vp, clientX, clientY) {
      var r = vp.getBoundingClientRect();
      return {
        x: clientX - r.left,
        y: clientY - r.top,
        inside:
          clientX >= r.left &&
          clientX <= r.right &&
          clientY >= r.top &&
          clientY <= r.bottom,
      };
    },
    attachPointer: function (vp, onMove) {
      var dragId = null;
      var pointerInVp = Arcade.pointerInVp;

      function handleMove(e) {
        if (dragId != null && e.pointerId !== dragId) return;
        var pos = pointerInVp(vp, e.clientX, e.clientY);
        var captured = vp.hasPointerCapture(e.pointerId);
        if (!captured && e.buttons === 0 && !pos.inside) return;
        e.preventDefault();
        onMove(e);
      }

      vp.addEventListener(
        "pointerdown",
        function (e) {
          e.preventDefault();
          dragId = e.pointerId;
          vp.setPointerCapture(e.pointerId);
          onMove(e);
        },
        { passive: false }
      );
      vp.addEventListener("pointermove", handleMove, { passive: false });

      function release(e) {
        if (e.pointerId !== dragId) return;
        dragId = null;
        try {
          vp.releasePointerCapture(e.pointerId);
        } catch (_) {}
      }
      vp.addEventListener("pointerup", release);
      vp.addEventListener("pointercancel", release);
    },
  };
})();
