const WA_NUMBER = "34685391213";

function waUrl(text) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

document.querySelectorAll("[data-wa]").forEach((el) => {
  const text = el.getAttribute("data-wa") || "Hola, quiero información sobre LanzarWeb.";
  el.setAttribute("href", waUrl(text));
  el.setAttribute("rel", "noopener");
  el.setAttribute("target", "_blank");
});

const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

(function initCanvas() {
  const canvas = document.getElementById("c");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: false });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener("resize", resize, { passive: true });
  resize();

  const settings = {
    count: reduceMotion ? 40 : 90,
    maxSpeed: 0.45,
    radius: 2,
    linkDist: 120,
    mouseRepelDist: 110,
    mouseRepelForce: 0.06,
    friction: 0.996,
    bg: getComputedStyle(document.documentElement).getPropertyValue("--bg").trim() || "#0b1020",
    linkRGBA: (a) => `rgba(140,170,255,${a * 0.32})`,
    dot: "#e8f0ff",
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const points = [];

  function spawn(n = settings.count) {
    for (let i = 0; i < n; i++) {
      points.push({
        x: rand(0, canvas.clientWidth),
        y: rand(0, canvas.clientHeight),
        vx: rand(-settings.maxSpeed, settings.maxSpeed),
        vy: rand(-settings.maxSpeed, settings.maxSpeed),
      });
    }
  }
  spawn();

  const mouse = { x: null, y: null, active: false };
  if (!reduceMotion) {
    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    }, { passive: true });
    window.addEventListener("mouseleave", () => { mouse.active = false; }, { passive: true });
  }

  function draw() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.fillStyle = settings.bg;
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1;
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i];
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        const r2 = settings.linkDist * settings.linkDist;
        if (d2 < r2) {
          ctx.strokeStyle = settings.linkRGBA(1 - d2 / r2);
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    ctx.fillStyle = settings.dot;
    for (const p of points) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, settings.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function step() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    for (const p of points) {
      if (mouse.active) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        const r = settings.mouseRepelDist;
        if (d2 < r * r && d2 > 0.0001) {
          const inv = 1 / Math.sqrt(d2);
          p.vx += dx * inv * settings.mouseRepelForce;
          p.vy += dy * inv * settings.mouseRepelForce;
        }
      }
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= settings.friction;
      p.vy *= settings.friction;
      if (p.x < -5) p.x = w + 5;
      if (p.x > w + 5) p.x = -5;
      if (p.y < -5) p.y = h + 5;
      if (p.y > h + 5) p.y = -5;
    }
    draw();
    if (!reduceMotion) requestAnimationFrame(step);
  }

  if (reduceMotion) draw();
  else requestAnimationFrame(step);
})();

(function enableLogoAutoScroll() {
  const track = document.querySelector(".logos-track");
  if (!track) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let rafId = null;
  let paused = false;

  function start() {
    if (rafId) return;
    track.classList.add("auto");
    const speed = 0.4;
    const loop = () => {
      if (!paused) {
        const max = Math.max(1, track.scrollWidth - track.clientWidth);
        if (max > 1) track.scrollLeft = (track.scrollLeft + speed) % max;
        else track.scrollLeft = 0;
      }
      rafId = requestAnimationFrame(loop);
    };
    rafId = requestAnimationFrame(loop);
  }

  function stop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const ro = new ResizeObserver(() => { stop(); start(); });
  ro.observe(track);
  track.addEventListener("mouseenter", () => { paused = true; });
  track.addEventListener("mouseleave", () => { paused = false; });
  track.addEventListener("touchstart", () => { paused = true; }, { passive: true });
  track.addEventListener("touchend", () => { paused = false; }, { passive: true });
  start();
})();
