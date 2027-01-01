/* The mind reader. It keeps a score for every thing and asks the question that splits the scores best. */
(function (root, make) { if (typeof module === 'object') module.exports = make(); else root.Mind = make(); })(this, function () {
  /* chance of each answer (yes, no, sometimes) when the book says no, sometimes or yes */
  var P = [[.05, .87, .08], [.3, .3, .4], [.86, .05, .09]], A = { y: 0, n: 1, s: 2 };
  /* how unsure the answer itself is, for each kind of entry */
  var H = P.map(function (r) { return -r.reduce(function (s, x) { return s + x * Math.log(x); }, 0); });
  function Mind(kb, pool, opt) { opt = opt || {}; this.kb = kb; this.rnd = opt.rnd || Math.random; this.T = pool; this.w = pool.map(function (t) { return t.w || 1; }); this.asked = {}; this.log = []; this.norm(); }
  Mind.prototype.norm = function () { var s = 0; this.w.forEach(function (x) { s += x; }); this.w = this.w.map(function (x) { return s ? x / s : 0; }); };
  Mind.prototype.top = function (n) { var w = this.w; return this.T.map(function (x, i) { return { t: x, p: w[i], i: i }; }).sort(function (a, b) { return b.p - a.p; }).slice(0, n || 1); };
  Mind.prototype.best = function () {
    var out = [], live = []; this.w.forEach(function (p, i) { if (p > 1e-7) live.push(i); });
    for (var q = 0; q < this.kb.q.length; q++) { if (this.asked[q]) continue; var m = [0, 0, 0], e = 0; for (var k = 0; k < live.length; k++) m[this.T[live[k]].v[q]] += this.w[live[k]];
      for (var a = 0; a < 3; a++) { var s = m[0] * P[0][a] + m[1] * P[1][a] + m[2] * P[2][a]; if (s > 0) e += s * Math.log(s); } out.push({ q: q, e: e + m[0] * H[0] + m[1] * H[1] + m[2] * H[2] }); }
    if (!out.length) return -1; out.sort(function (a, b) { return a.e - b.e; }); var wide = this.log.length < 3 ? .1 : .015, c = out.filter(function (o) { return o.e <= out[0].e + wide; }).slice(0, 5); return c[Math.floor(this.rnd() * c.length)].q;
  };
  /* what to do next: ask a question, or name a thing */
  Mind.prototype.next = function () { var n = this.log.length, t = this.top(1)[0], left = 20 - n; if (left <= 0) return null; if (t.p > .9 && n > 4 || left <= 1 || left <= 2 && t.p > .4 || left <= 4 && t.p > .62 || left <= 7 && t.p > .8) return { guess: t.t, p: t.p }; var q = this.best(); return q < 0 ? { guess: t.t, p: t.p } : { q: q }; };
  Mind.prototype.answer = function (q, a) { this.log.push({ q: q, a: a, w: this.w }); this.asked[q] = 1; if (a !== 'd') { var c = A[a], T = this.T; this.w = this.w.map(function (p, i) { return p * P[T[i].v[q]][c]; }); this.norm(); } };
  Mind.prototype.wrong = function (t) { this.log.push({ g: t, w: this.w }); var i = this.T.indexOf(t); this.w = this.w.slice(); this.w[i] = 0; this.norm(); };
  Mind.prototype.undo = function () { var l = this.log.pop(); if (!l) return; this.w = l.w; if (l.q !== undefined) delete this.asked[l.q]; };
  /* how alike two things are, from 0 to 1 */
  function like(a, b) { var s = 0, n = 0; for (var i = 0; i < a.v.length; i++) if (a.v[i] || b.v[i]) { n += 2; s += 2 - Math.abs(a.v[i] - b.v[i]); } return n ? s / n : 0; }
  function unpack(d) { var kb = { q: d.q.map(function (x) { return { id: x[0], g: d.g[x[1]], t: x[2] }; }), g: d.g }; kb.t = d.t.map(function (x) { var v = Array.prototype.map.call(x[3], Number); while (v.length < kb.q.length) v.push(0); return { n: x[0], a: x[1], c: x[2], v: v, full: x[1] + x[0] }; }); return kb; }
  return { Mind: Mind, like: like, unpack: unpack };
});
