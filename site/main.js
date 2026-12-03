// ---- Edit these two values ----
// Paste your Google Drive CV share link here (Share > Anyone with the link > Viewer).
const CV_URL = "";
const EMAIL = "aymanel-gendy@hotmail.com";
// --------------------------------

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
document.documentElement.classList.add("js");
document.getElementById("year").textContent = new Date().getFullYear();

// Email + CV links
document.getElementById("mail-link").href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Service request");

// CV download: ask for name/email first (Netlify emails Ayman who and when), then open the CV
const cvModal = document.getElementById("cv-modal"), cvForm = document.getElementById("cv-form"), cvReady = document.getElementById("cv-ready");
const openCv = () => { cvModal.hidden = false; cvForm.querySelector("input[name=name]").focus(); };
const closeCv = () => { cvModal.hidden = true; };
document.getElementById("cv-link").addEventListener("click", openCv);
document.getElementById("cv-close").addEventListener("click", closeCv);
cvModal.addEventListener("click", (e) => { if (e.target === cvModal) closeCv(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !cvModal.hidden) closeCv(); });
cvForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  try {
    await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(cvForm)).toString() });
  } catch {}
  cvForm.hidden = true; cvReady.hidden = false;
  const open = document.getElementById("cv-open");
  if (CV_URL) { open.href = CV_URL; }
  else { open.removeAttribute("href"); open.setAttribute("aria-disabled", "true"); document.getElementById("cv-ready-text").textContent = "The CV link is being added. I'll email you a copy."; }
});

// Scroll reveal with stagger inside each group
const groups = new Map();
document.querySelectorAll(".reveal").forEach((el) => {
  const p = el.parentElement;
  const i = groups.get(p) || 0;
  groups.set(p, i + 1);
  el.style.setProperty("--d", Math.min(i * 0.09, 0.45) + "s");
});
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal, .steps").forEach((el) => revealIO.observe(el));


// Count-up stats
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = reduce ? 1 : 1200;
    const step = (t) => { const k = Math.min((t - t0) / dur, 1); el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); countIO.unobserve(el);
  });
}, { threshold: 0.6 });
document.querySelectorAll("[data-count]").forEach((el) => countIO.observe(el));

// Live test runner (loops)
const items = [...document.querySelectorAll("#run-list li")];
const bar = document.getElementById("run-bar"), state = document.getElementById("run-state"), result = document.getElementById("run-result");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function runSuite() {
  items.forEach((li) => { li.className = ""; li.querySelector(".ms").textContent = ""; });
  bar.style.width = "0"; result.classList.remove("show"); state.textContent = "running"; state.classList.remove("done");
  await wait(500);
  for (let i = 0; i < items.length; i++) {
    const li = items[i];
    li.classList.add("active");
    await wait(reduce ? 0 : 650);
    li.classList.replace("active", "pass");
    li.querySelector(".ms").textContent = li.dataset.ms + "ms";
    bar.style.width = ((i + 1) / items.length) * 100 + "%";
  }
  state.textContent = "passed"; state.classList.add("done"); result.classList.add("show");
  if (!reduce) { await wait(4200); runSuite(); }
}
runSuite();

// Background glow follows the pointer; tiles get a spotlight
window.addEventListener("pointermove", (e) => {
  document.documentElement.style.setProperty("--mx", e.clientX + "px");
  document.documentElement.style.setProperty("--my", e.clientY + "px");
}, { passive: true });
document.querySelectorAll(".tile, .svc").forEach((el) => {
  el.addEventListener("pointermove", (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty("--x", e.clientX - r.left + "px");
    el.style.setProperty("--y", e.clientY - r.top + "px");
  });
});

// Active nav link
const navLinks = [...document.querySelectorAll(".nav nav a")];
const navIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-45% 0px -50% 0px" });
navLinks.forEach((a) => { const s = document.querySelector(a.getAttribute("href")); if (s) navIO.observe(s); });

// Service buttons prefill the form
const select = document.getElementById("f-service");
document.querySelectorAll(".svc-go").forEach((b) => b.addEventListener("click", () => {
  select.value = b.dataset.service;
  document.getElementById("contact").scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  select.classList.remove("flash"); void select.offsetWidth; select.classList.add("flash");
}));

// Change the details hint when someone shares a job
const details = document.getElementById("f-details");
const hint = details.placeholder;
select.addEventListener("change", () => {
  const job = select.value === "Job Opportunity";
  details.placeholder = job ? "The role, the company, and a link to the job post if you have one." : hint;
  document.getElementById("details-label").textContent = job ? "Tell me about the role" : "What are we testing?";
});
document.querySelectorAll(".svc-go").forEach((b) => b.addEventListener("click", () => select.dispatchEvent(new Event("change"))));

// Submit to Netlify without leaving the page; falls back to normal submit
const form = document.getElementById("req-form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  form.classList.add("busy");
  try {
    const res = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams(new FormData(form)).toString(),
    });
    if (!res.ok) throw new Error(res.status);
    form.classList.add("done");
    form.reset();
  } catch {
    form.submit();
  } finally {
    form.classList.remove("busy");
  }
});

// Bug hunt: 5 bugs hidden on the page
const bugs = [...document.querySelectorAll("[data-bug]")];
const bugCount = document.getElementById("bug-count"), hunt = document.getElementById("hunt"), toast = document.getElementById("toast");
let found = 0;
bugCount.textContent = "0/" + bugs.length;
function burst(x, y, n, colors) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i");
    s.className = "spark"; s.style.left = x + "px"; s.style.top = y + "px"; s.style.background = colors[i % colors.length];
    document.body.appendChild(s);
    const a = Math.random() * Math.PI * 2, d = 40 + Math.random() * (n > 20 ? 220 : 60);
    s.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px, ${Math.sin(a) * d + (n > 20 ? 120 : 20)}px) rotate(${Math.random() * 540}deg)`, opacity: 0 }],
      { duration: 900 + Math.random() * 700, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = () => s.remove();
  }
}
bugs.forEach((b) => b.addEventListener("click", (e) => {
  e.preventDefault(); e.stopPropagation();
  if (b.classList.contains("squashed")) return;
  b.classList.add("squashed"); found++;
  bugCount.textContent = found + "/" + bugs.length;
  hunt.classList.add("bump"); setTimeout(() => hunt.classList.remove("bump"), 300);
  const r = b.getBoundingClientRect(); burst(r.left + 13, r.top + 13, 10, ["#f5b74a", "#3ee07f"]);
  if (found === bugs.length) {
    hunt.classList.add("win"); toast.classList.add("show");
    burst(innerWidth / 2, innerHeight - 160, 60, ["#3ee07f", "#2bc4c4", "#f5b74a", "#eef2ef"]);
  }
}));
document.getElementById("toast-go").addEventListener("click", () => toast.classList.remove("show"));
