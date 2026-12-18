const API_URL = "https://saurabh-portfolio-backend-06wt.onrender.com";

function getVisitorId() {
  try {
    let id = localStorage.getItem("vid");
    if (!id) {
      id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2));
      localStorage.setItem("vid", id);
    }
    return id;
  } catch (e) {
    return "no-storage";
  }
}

const params = new URLSearchParams(location.search);
const SOURCE = params.get("src") || "";

function send(path, payload) {
  return fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify(payload),
    keepalive: true,
  }).catch(() => {});
}

function trackEvent(type, target) {
  return send("/track", {
    type,
    target: target || "",
    vid: getVisitorId(),
    src: SOURCE,
    page: location.pathname,
    referrer: document.referrer ? new URL(document.referrer).hostname : "",
  });
}

try {
  if (!sessionStorage.getItem("visited")) {
    sessionStorage.setItem("visited", "1");
    trackEvent("visit");
  }
} catch (e) {
  trackEvent("visit");
}

document.addEventListener("click", (e) => {
  const el = e.target.closest("[data-track]");
  if (el) trackEvent("click", el.dataset.track);
});

const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  if (!data.name.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email) || data.message.trim().length < 5) {
    statusEl.className = "err";
    statusEl.textContent = "Please enter your name, a valid email and a message of at least 5 characters.";
    return;
  }
  statusEl.className = "";
  statusEl.textContent = "Sending...";
  try {
    const res = await fetch(API_URL + "/contact", {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(data),
    });
    const out = await res.json();
    if (out.ok) {
      form.reset();
      statusEl.className = "ok";
      statusEl.textContent = "Message sent. Thank you!";
    } else {
      statusEl.className = "err";
      statusEl.textContent = out.error || "Could not send. Please try again.";
    }
  } catch (err) {
    statusEl.className = "err";
    statusEl.textContent = "The server may be waking up. Please try again in a minute.";
  }
});

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

(function typing() {
  const el = document.getElementById("typed");
  const roles = ["B.Tech CSE student", "mathematics teacher", "project builder", "future software engineer"];
  if (reduceMotion) return;
  let r = 0, i = roles[0].length, deleting = true;
  function tick() {
    const word = roles[r];
    el.textContent = word.slice(0, i);
    let delay = deleting ? 45 : 90;
    if (!deleting && i === word.length) { deleting = true; delay = 1600; }
    else if (deleting && i === 0) { deleting = false; r = (r + 1) % roles.length; delay = 300; }
    else { i += deleting ? -1 : 1; }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1800);
})();

(function tabs() {
  const buttons = [...document.querySelectorAll(".tabs button")];
  function select(btn) {
    buttons.forEach((b) => {
      const on = b === btn;
      b.setAttribute("aria-selected", on);
      b.tabIndex = on ? 0 : -1;
      document.getElementById("pane-" + b.dataset.pane).hidden = !on;
    });
    btn.focus();
  }
  buttons.forEach((b, i) => {
    b.addEventListener("click", () => select(b));
    b.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") select(buttons[(i + 1) % buttons.length]);
      if (e.key === "ArrowLeft") select(buttons[(i - 1 + buttons.length) % buttons.length]);
    });
  });
})();

(function skills() {
  const filters = [...document.querySelectorAll(".filter")];
  const items = [...document.querySelectorAll("#skill-list li")];
  filters.forEach((f) => f.addEventListener("click", () => {
    filters.forEach((x) => { x.classList.toggle("on", x === f); x.setAttribute("aria-pressed", x === f); });
    items.forEach((li) => { li.hidden = !(f.dataset.filter === "all" || li.dataset.cat === f.dataset.filter); });
  }));
})();

(function project() {
  const btn = document.getElementById("project-toggle");
  const more = document.getElementById("project-more");
  btn.addEventListener("click", () => {
    const open = more.hidden;
    more.hidden = !open;
    btn.setAttribute("aria-expanded", open);
    btn.textContent = open ? "Hide details" : "Show details";
  });
})();

(function copyEmail() {
  const btn = document.getElementById("copy-email");
  const email = "saurabhcharbhare@gmail.com";
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      btn.textContent = "Copied";
    } catch (e) {
      btn.textContent = "Press and hold the email to copy";
    }
    setTimeout(() => (btn.textContent = "Copy"), 2200);
  });
})();

(function theme() {
  const btn = document.getElementById("theme");
  const label = document.getElementById("theme-label");
  const root = document.documentElement;
  function paint() { label.textContent = root.getAttribute("data-theme") === "dark" ? "Light" : "Dark"; }
  paint();
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    paint();
  });
})();

(function scrolling() {
  const bar = document.getElementById("progress");
  addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (max > 0 ? (scrollY / max) * 100 : 0) + "%";
  }, { passive: true });

  const links = [...document.querySelectorAll("#nav a")];
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) links.forEach((a) => { if (a.getAttribute("href") === "#" + en.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) spy.observe(s); });

    const rev = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rev.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach((s) => rev.observe(s));
  } else {
    document.querySelectorAll(".reveal").forEach((s) => s.classList.add("in"));
  }
})();

(function spotlight() {
  const hero = document.querySelector(".hero");
  if (reduceMotion || !matchMedia("(pointer: fine)").matches) return;
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty("--mx", e.clientX - r.left + "px");
    hero.style.setProperty("--my", e.clientY - r.top + "px");
  });
})();

(function followBar() {
  const bar = document.getElementById("followbar");
  try { if (sessionStorage.getItem("followClosed")) return; } catch (e) {}
  let shown = false;
  function show() { if (!shown) { shown = true; bar.hidden = false; } }
  setTimeout(show, 6000);
  addEventListener("scroll", () => { if (scrollY > 500) show(); }, { passive: true });
  document.getElementById("followclose").addEventListener("click", () => {
    bar.hidden = true;
    try { sessionStorage.setItem("followClosed", "1"); } catch (e) {}
  });
})();
