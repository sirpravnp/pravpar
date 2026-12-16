// Interactive heart: the seam between the engraved and stippled halves follows
// the pointer (or a horizontal drag on touch), drifts slowly when idle, and a
// click makes the heart beat.
(function () {
  var h = document.querySelector(".heart");
  if (!h) return;
  var eng = h.querySelector(".engraved"), sti = h.querySelector(".stippled");
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Fixed ragged offsets per row give the seam its pixelated edge.
  var rows = 36, off = [];
  for (var i = 0; i < rows; i++) off.push(Math.round((Math.random() * 2 - 1) * 2) * 1.6);

  function draw(s) {
    var pts = [];
    for (var i = 0; i < rows; i++) {
      var x = Math.min(100, Math.max(0, s * 100 + off[i])).toFixed(2) + "%";
      pts.push(x + " " + (i * 100 / rows).toFixed(2) + "%", x + " " + ((i + 1) * 100 / rows).toFixed(2) + "%");
    }
    var seam = pts.join(",");
    eng.style.clipPath = "polygon(0 0," + seam + ",0 100%)";
    sti.style.clipPath = "polygon(100% 0," + seam + ",100% 100%)";
  }

  var cur = 0.52, target = 0.52, active = false, t0 = performance.now();
  function frame(now) {
    if (!active) target = still ? 0.52 : 0.52 + 0.14 * Math.sin((now - t0) / 2400);
    cur += (target - cur) * (active ? 0.25 : 0.06);
    draw(cur);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  function follow(e) {
    var r = h.getBoundingClientRect();
    target = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    active = true;
  }
  h.addEventListener("pointermove", follow);
  h.addEventListener("pointerdown", follow);
  h.addEventListener("pointerleave", function () { active = false; });
  h.addEventListener("pointercancel", function () { active = false; });
  h.addEventListener("pointerup", function (e) { if (e.pointerType !== "mouse") active = false; });

  h.addEventListener("click", function () {
    if (still) return;
    h.classList.remove("beat");
    void h.offsetWidth;
    h.classList.add("beat");
  });
  h.addEventListener("animationend", function () { h.classList.remove("beat"); });
})();
