/* Scroll-driven walkthrough: draws pre-rendered frames on a canvas.
   Frames load coarse-to-fine, so scrubbing works almost at once and sharpens in time.
   Only frames near the current position stay decoded, to keep phone memory low. */
window.DPFrames = function (canvas, opt) {
  var ctx = canvas.getContext('2d', { alpha: false });
  var n = opt.count, blobs = new Array(n), bitmaps = new Map(), decoding = new Set();
  var want = 0, drawn = -1, dead = false, ready = false, queue = [], active = 0, tries = {};
  var ANCHOR = 16, NEAR = opt.near || 10;
  var saver = navigator.connection && navigator.connection.saveData;

  function url(i) { return opt.dir + 'f' + ('00' + (i + 1)).slice(-3) + '.webp'; }
  var queued = {};
  [n, 16, 8, 4, 2, 1].forEach(function (step) {
    if (saver && step < 4) return;
    for (var i = 0; i < n; i += step) if (!queued[i]) { queued[i] = true; queue.push(i); }
  });

  function decode(blob) {
    if (window.createImageBitmap) return createImageBitmap(blob);
    var im = new Image(), u = URL.createObjectURL(blob);
    im.src = u;
    return im.decode().then(function () { URL.revokeObjectURL(u); return im; });
  }
  function keep(i) { return i % ANCHOR === 0 || Math.abs(i - want) <= NEAR; }
  function need(i) {
    if (i < 0 || i >= n || !blobs[i] || bitmaps.has(i) || decoding.has(i)) return;
    decoding.add(i);
    decode(blobs[i]).then(function (b) {
      decoding.delete(i);
      if (dead || !keep(i)) { if (b.close) b.close(); return; }
      bitmaps.set(i, b);
      draw();
      if (!ready) { ready = true; opt.onReady(); }
    }, function () { decoding.delete(i); blobs[i] = null; if (i === 0 && !ready) opt.onFail(); });
  }
  function draw() {
    var best = -1, gap = Infinity;
    bitmaps.forEach(function (b, i) { var g = Math.abs(i - want); if (g < gap) { gap = g; best = i; } });
    if (best < 0 || best === drawn) return;
    var b = bitmaps.get(best);
    if (canvas.width !== b.width || canvas.height !== b.height) { canvas.width = b.width; canvas.height = b.height; }
    ctx.drawImage(b, 0, 0);
    drawn = best;
  }
  function pump() {
    while (!dead && active < 6 && queue.length) load(queue.shift());
  }
  function load(i) {
    active++;
    fetch(url(i)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(function (b) {
      blobs[i] = b;
      if (keep(i)) need(i);
    }).catch(function () {
      tries[i] = (tries[i] || 0) + 1;
      if (tries[i] < 3) queue.push(i); else if (i === 0 && !ready) opt.onFail();
    }).then(function () { active--; pump(); });
  }
  pump();

  return {
    seek: function (p) {
      var i = Math.max(0, Math.min(n - 1, Math.round(p * (n - 1))));
      if (i === want) return;
      want = i;
      bitmaps.forEach(function (b, k) { if (!keep(k)) { if (b.close) b.close(); bitmaps.delete(k); } });
      for (var d = 0; d <= NEAR; d++) { need(i + d); need(i - d); }
      draw();
    },
    stats: function () { return { want: want, drawn: drawn, decoded: bitmaps.size, left: queue.length }; },
    destroy: function () { dead = true; bitmaps.forEach(function (b) { if (b.close) b.close(); }); bitmaps.clear(); }
  };
};
