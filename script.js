// ===== EDIT THESE =====
const CONFIG = {
  herName: "my love",
  yourName: "Mani",
  photo: "photo.jpg", // put her photo next to index.html (optional)
  letter: `My dearest,

As this year ends, I keep thinking about how lucky I am to have you in my life.

You make the good days better and the hard days lighter. Today I welcome you into my life with my whole heart, into my plans, my dreams and every ordinary morning.

Happy New Year. I can't wait to live it with you.`
};
// ======================

const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

$("hello").textContent = "To " + CONFIG.herName;
const signOff = () => $("sign").textContent = "Forever yours, " + CONFIG.yourName;

/* Photo appears only if the file exists */
$("photo").onload = () => $("photoBox").hidden = false;
$("photo").src = CONFIG.photo;

/* Countdown to midnight in her own time zone. Add ?preview to the URL to test midnight. */
const target = location.search.includes("preview") ? Date.now() + 5000 : new Date(2027, 0, 1).getTime();
let timer;
function tick() {
  const left = Math.ceil((target - Date.now()) / 1000);
  if (left <= 0) {
    clearInterval(timer);
    $("countdown").hidden = true;
    $("midnight").hidden = false;
    celebrate();
    return;
  }
  const parts = { d: left / 86400, h: (left / 3600) % 24, m: (left / 60) % 60, s: left % 60 };
  for (const k in parts) $(k).textContent = String(Math.floor(parts[k])).padStart(2, "0");
}

/* Sky: twinkling stars, floating hearts, fireworks */
const canvas = $("sky"), ctx = canvas.getContext("2d");
let W, H, stars = [], hearts = [], sparks = [];
function resize() {
  const r = window.devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  canvas.width = W * r; canvas.height = H * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
  stars = Array.from({ length: Math.min(180, W / 6) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.4 + .3, p: Math.random() * 6 }));
  hearts = Array.from({ length: W < 600 ? 12 : 24 }, () => newHeart(Math.random() * H));
}
function newHeart(y = H + 20) {
  return { x: Math.random() * W, y, s: Math.random() * 10 + 6, v: Math.random() * .6 + .3, a: Math.random() * .4 + .15 };
}
function heartPath(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s * .9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .6, y - s * 1.2, x, y - s * .3);
  ctx.bezierCurveTo(x + s * .6, y - s * 1.2, x + s * 1.6, y - s * .2, x, y + s * .9);
  ctx.fill();
}
function burst(x, y, heartShape = Math.random() < .5) {
  const hue = [340, 320, 45, 280, 10][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 70; i++) {
    const t = (i / 70) * Math.PI * 2;
    let vx, vy;
    if (heartShape) {
      vx = 16 * Math.sin(t) ** 3 / 5;
      vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 5;
    } else {
      const speed = Math.random() * 3.5 + .5;
      vx = Math.cos(t) * speed; vy = Math.sin(t) * speed;
    }
    sparks.push({ x, y, vx, vy, life: 1, hue });
  }
}
function celebrate() {
  for (let i = 0; i < 12; i++) setTimeout(() => burst(W * (.15 + Math.random() * .7), H * (.12 + Math.random() * .45), i % 2 === 0), i * 350);
}
function draw(t = 0) {
  ctx.clearRect(0, 0, W, H);
  for (const s of stars) {
    ctx.fillStyle = `rgba(255,244,236,${.45 + .45 * Math.sin(t / 700 + s.p)})`;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
  }
  hearts.forEach((h, i) => {
    h.y -= h.v; h.x += Math.sin((t + i * 900) / 1400) * .3;
    ctx.fillStyle = `rgba(255,92,138,${h.a})`;
    heartPath(h.x, h.y, h.s);
    if (h.y < -20) hearts[i] = newHeart();
  });
  sparks = sparks.filter(p => p.life > 0);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy; p.vx *= .98; p.vy = p.vy * .98 + .025; p.life -= .011;
    ctx.fillStyle = `hsla(${p.hue},100%,70%,${Math.max(p.life, 0)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, 2.2, 0, 7); ctx.fill();
  }
  if (!calm) requestAnimationFrame(draw);
}
addEventListener("resize", () => { resize(); if (calm) draw(); });
addEventListener("pointerdown", e => { if (!calm && !e.target.closest("button,a")) burst(e.clientX, e.clientY); });
$("celebrate").onclick = celebrate;

/* Letter with typewriter effect */
$("envelope").onclick = () => {
  $("envelope").hidden = true;
  $("paper").hidden = false;
  const out = $("typed"), text = CONFIG.letter;
  if (calm) { out.textContent = text; signOff(); return; }
  let i = 0;
  (function type() {
    out.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(type, 35);
    else { signOff(); celebrate(); }
  })();
};

document.querySelectorAll(".card").forEach(c => c.onclick = () => c.classList.toggle("flip"));

/* Soft music box, generated in the browser (no audio file needed) */
let audio, loop, step = 0;
const notes = [523, 659, 784, 988, 880, 784, 659, 698, 587, 698, 880, 784, 659, 587, 523, 392];
function chime() {
  const osc = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
  osc.frequency.value = notes[step++ % notes.length];
  gain.gain.setValueAtTime(.09, now);
  gain.gain.exponentialRampToValueAtTime(.001, now + 1.4);
  osc.connect(gain).connect(audio.destination);
  osc.start(now); osc.stop(now + 1.5);
}
$("music").onclick = () => {
  const btn = $("music");
  if (loop) { clearInterval(loop); loop = null; }
  else { audio ||= new AudioContext(); audio.resume(); chime(); loop = setInterval(chime, 520); }
  btn.textContent = loop ? "❚❚ Pause music" : "♪ Play music";
  btn.setAttribute("aria-pressed", !!loop);
};

/* Scroll reveal */
document.documentElement.classList.add("js");
const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("show")), { threshold: .12 });
document.querySelectorAll(".reveal").forEach(el => seen.observe(el));

resize();
draw();
timer = setInterval(tick, 250);
tick();
