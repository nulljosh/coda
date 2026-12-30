// The footer drive-in. codaRound (landing.js) runs the quotes; this adds the engraved night behind them, one fragment shader:
// stars, hills lit by the screen, and two searchlights that follow the pointer. A right answer sends rings out from the screen.
(function () {
  var drive = document.querySelector('.drive'), screen = drive.querySelector('.screen'), quip = drive.querySelector('.quip'), art = drive.querySelector('[data-art]');
  var pulse = 9; // seconds since the last right answer
  // Real last lines only: each of these closes its movie.
  var LAST = [
    ['Louis, I think this is the beginning of a beautiful friendship.', ['Casablanca', 'The Maltese Falcon', 'Notorious', 'The Third Man'], 'Casablanca', 'lGCEKlJo2CnWydQj7aamY7s1S7Q', 1942],
    ["Roads? Where we're going, we don't need roads.", ['Back to the Future', 'The Time Machine', 'Ghostbusters', 'Mad Max'], 'Back to the Future', 'vN5B5WgYscRGcQpVhHl6p9DDTP0', 1985],
    ["Well, nobody's perfect.", ['Some Like It Hot', 'The Apartment', 'Roman Holiday', 'Tootsie'], 'Some Like It Hot', 'hVIKyTK13AvOGv7ICmJjK44DTzp', 1959],
    ['After all, tomorrow is another day!', ['Gone with the Wind', 'Annie', 'Little Women', 'Doctor Zhivago'], 'Gone with the Wind', 'lNz2Ow0wGCAvzckW7EOjE03KcYv', 1939],
    ["All right, Mr. DeMille, I'm ready for my close-up.", ['Sunset Boulevard', 'All About Eve', 'A Star Is Born', "Singin' in the Rain"], 'Sunset Boulevard', 'zt8aQ6ksqK6p1AopC5zVTDS9pKT', 1950],
    ['It was beauty killed the beast.', ['King Kong', 'Beauty and the Beast', 'Godzilla', 'Frankenstein'], 'King Kong', 'lHlnxKL5GbgRibyRFI7n1Ey850i', 1933],
    ["Oh, Auntie Em, there's no place like home!", ['The Wizard of Oz', 'Alice in Wonderland', 'Peter Pan', 'Mary Poppins'], 'The Wizard of Oz', 'uCC3j4pV9eOZwzDUWp2ilbcTf1f', 1939]
  ];
  codaRound(drive, LAST, function (what, right, line) {
    drive.classList.toggle('picked', what === 'pick'); drive.classList.toggle('win', right);
    quip.src = 'brand/quip-' + (what === 'ask' ? 'idle' : right ? 'cheer' : 'oops') + '-dark.svg';
    art.hidden = what === 'ask';
    if (what === 'ask') { drive.querySelector('[data-status]').textContent = ''; return; }
    art.src = CODA_ART + 'w342/' + line[3] + '.jpg';
    if (right) { pulse = 0; if (still) draw(); }
  });

  var canvas = drive.querySelector('canvas'), gl = canvas.getContext('webgl', { antialias: false, alpha: false }), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FRAG = `precision highp float;
uniform vec2 res, scr, aim; uniform vec3 paper, ink, lot; uniform float time, dpr, hz, pulse;
float hash(float n) { return fract(sin(n) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(float x) { float i = floor(x), f = fract(x); return mix(hash(i), hash(i + 1.0), f * f * (3.0 - 2.0 * f)); }
float fbm(float x) { return noise(x) * 0.55 + noise(x * 2.1) * 0.28 + noise(x * 4.3) * 0.17; }
// Ink lines: 1 where ink falls for tone t, across coordinate d with spacing s.
float ruled(float d, float s, float t) { return t <= 0.0 ? 0.0 : 1.0 - smoothstep(t - 0.14, t + 0.14, abs(fract(d / s) - 0.5) * 2.0); }
float beam(vec2 p, vec2 from, vec2 to, float w) {
  vec2 d = normalize(to - from), q = p - from; float along = dot(q, d), off = abs(q.x * d.y - q.y * d.x);
  float r = w + along * 0.085;
  return along < 0.0 ? 0.0 : (1.0 - smoothstep(r * 0.86, r, off)) * exp(-along / (900.0 * dpr)) * 0.42;
}
void main() {
  vec2 p = gl_FragCoord.xy; float x = p.x / dpr, y = p.y / dpr, s = 4.0 * dpr, amt = 0.0;
  float d = length((p - scr) * vec2(0.62, 1.0)) / dpr, lit = exp(-d / 260.0);
  float h1 = hz + 40.0 + fbm(x * 0.0042 + 3.0) * 150.0, h2 = hz + fbm(x * 0.007 + 20.0) * 78.0;
  vec3 ground = paper;
  if (y < hz) { ground = lot; amt = ruled(p.y, s, 0.2 * lit); }
  else if (y < h2) amt = ruled(p.x * 0.7 + p.y * 0.7, s, 0.20 + 0.34 * lit + 0.3 * smoothstep(9.0, 0.0, h2 - y));
  else if (y < h1) amt = ruled(p.x * 0.8 - p.y * 0.6, s, 0.10 + 0.2 * lit + 0.25 * smoothstep(7.0, 0.0, h1 - y));
  else {
    vec2 c = floor(vec2(x, y) / 26.0), o = vec2(hash2(c), hash2(c + 7.0)) * 18.0 + 4.0; float r = hash2(c + 3.0);
    vec2 q = abs(vec2(x, y) - c * 26.0 - o);
    if (r > 0.86) amt = step(q.x + q.y, r > 0.985 ? 3.4 : 1.5) * (0.55 + 0.45 * sin(time * 1.6 + r * 90.0));
    float b = beam(p, vec2(res.x * 0.08, hz * dpr), aim, 7.0 * dpr) + beam(p, vec2(res.x * 0.92, hz * dpr), aim, 7.0 * dpr);
    amt = max(amt, ruled(p.y, s, min(b, 0.5)) * 0.4);
    float ring = d - pulse * 520.0;
    amt = max(amt, ruled(ring, 26.0, 0.55) * smoothstep(-170.0, 0.0, ring) * step(ring, 0.0) * max(0.0, 1.0 - pulse / 2.2));
  }
  gl_FragColor = vec4(mix(ground, ink, clamp(amt, 0.0, 1.0) * 0.72), 1.0);
}`;
  if (!gl) { canvas.style.display = 'none'; return; }
  var prog = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }'], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (s) {
    var sh = gl.createShader(s[0]); gl.shaderSource(sh, s[1]); gl.compileShader(sh); gl.attachShader(prog, sh);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); canvas.style.display = 'none'; return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var u = {}; ['res', 'scr', 'aim', 'paper', 'ink', 'lot', 'time', 'dpr', 'hz', 'pulse'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });
  function rgb(name) { var h = getComputedStyle(drive).getPropertyValue(name).trim(); return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16) / 255; }); }
  gl.uniform3fv(u.paper, rgb('--scene-paper')); gl.uniform3fv(u.ink, rgb('--scene-ink')); gl.uniform3fv(u.lot, rgb('--lot'));

  var raf = 0, on = false, t0 = performance.now(), last = t0, to = null, aim = null;
  function draw() {
    // ponytail: dpr capped at 2; a 3x phone canvas costs memory for no visible gain.
    var dpr = Math.min(devicePixelRatio || 1, 2), W = drive.clientWidth, H = drive.clientHeight, w = Math.round(W * dpr), h = Math.round(H * dpr), now = performance.now(), t = still ? 0 : (now - t0) / 1000;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    pulse = still ? 9 : pulse + Math.min(0.1, (now - last) / 1000); last = now;
    // No pointer (or it left): the lights sweep on their own.
    var goal = to || [W * (0.5 + 0.36 * Math.sin(t * 0.35)), H - 60 - 40 * Math.sin(t * 0.5)];
    aim = aim ? [aim[0] + (goal[0] - aim[0]) * 0.07, aim[1] + (goal[1] - aim[1]) * 0.07] : goal;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(u.res, w, h); gl.uniform2f(u.aim, aim[0] * dpr, aim[1] * dpr);
    gl.uniform2f(u.scr, (screen.offsetLeft + screen.offsetWidth / 2) * dpr, (H - screen.offsetTop - screen.offsetHeight / 2) * dpr);
    gl.uniform1f(u.hz, H - screen.offsetTop - screen.offsetHeight - 64); // the ground starts just under the screen
    gl.uniform1f(u.time, t); gl.uniform1f(u.dpr, dpr); gl.uniform1f(u.pulse, pulse);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function loop() { draw(); raf = on && !still ? requestAnimationFrame(loop) : 0; }
  function point(e) { var r = drive.getBoundingClientRect(); to = [e.clientX - r.left, r.bottom - e.clientY]; }
  if (!still) { drive.addEventListener('pointermove', point); drive.addEventListener('pointerdown', point); drive.addEventListener('pointerleave', function () { to = null; }); }
  new IntersectionObserver(function (es) { on = es[0].isIntersecting; cancelAnimationFrame(raf); if (on) loop(); }).observe(drive);
  if (still) new ResizeObserver(draw).observe(drive);
})();
