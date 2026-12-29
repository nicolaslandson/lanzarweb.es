const WA_NUMBER = "34685391213";
const GA_ID = "G-R9V5RW0MKH";
const CONSENT_KEY = "lw-consent";

function waUrl(text) {
  return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(text)}`;
}

document.querySelectorAll("[data-wa]").forEach((el) => {
  const text = el.getAttribute("data-wa") || "Hola, quiero información sobre LanzarWeb.";
  if (!el.getAttribute("href")) el.setAttribute("href", waUrl(text));
  el.setAttribute("rel", "noopener");
  el.setAttribute("target", "_blank");
});

function loadAnalytics() {
  if (window.__lwGaLoaded) return;
  window.__lwGaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
  document.head.appendChild(script);
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { anonymize_ip: true });
}

function setConsent(value) {
  localStorage.setItem(CONSENT_KEY, value);
  document.querySelector(".cookie-banner")?.remove();
  if (value === "accepted") loadAnalytics();
}

function initConsent() {
  const current = localStorage.getItem(CONSENT_KEY);
  if (current === "accepted") {
    loadAnalytics();
    return;
  }
  if (current === "rejected") return;

  const banner = document.createElement("div");
  banner.className = "cookie-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-label", "Consentimiento de cookies");
  banner.innerHTML = `
    <p>Usamos cookies de analítica de Google Analytics solo si las aceptas. Puedes cambiar de opinión cuando quieras. Más información en la <a href="/cookies.html">política de cookies</a>.</p>
    <div class="cta-row start">
      <button class="btn btn-primary" type="button" data-consent="accepted">Aceptar</button>
      <button class="btn" type="button" data-consent="rejected">Rechazar</button>
    </div>
  `;
  banner.querySelectorAll("[data-consent]").forEach((btn) => {
    btn.addEventListener("click", () => setConsent(btn.getAttribute("data-consent")));
  });
  document.body.appendChild(banner);
}

initConsent();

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

(function enableLogoMarquee() {
  const track = document.querySelector(".logos-track");
  if (!track) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    track.classList.add("static");
    return;
  }

  const originals = [...track.children];
  originals.forEach((item) => {
    const clone = item.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    track.appendChild(clone);
  });

  let offset = 0;
  let paused = false;
  let last = performance.now();
  const speed = 36;

  function halfWidth() {
    return track.scrollWidth / 2;
  }

  function tick(now) {
    const dt = Math.min(32, now - last);
    last = now;
    if (!paused) {
      offset += (speed * dt) / 1000;
      const half = halfWidth();
      if (half > 0 && offset >= half) offset -= half;
      track.style.transform = `translate3d(${-offset}px,0,0)`;
    }
    requestAnimationFrame(tick);
  }

  track.addEventListener("mouseenter", () => { paused = true; });
  track.addEventListener("mouseleave", () => { paused = false; });
  track.addEventListener("touchstart", () => { paused = true; }, { passive: true });
  track.addEventListener("touchend", () => { paused = false; }, { passive: true });
  requestAnimationFrame(tick);
})();
