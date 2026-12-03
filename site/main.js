// ---- Edit these two values ----
// The CV file lives next to this page. To update it, replace site/AymanElGendy_CV.pdf.
const CV_URL = "AymanElGendy_CV.pdf";
const EMAIL = "aymanel-gendy@hotmail.com";
// Forms go straight to Ayman's n8n, which emails him and sends the proposal
const FORM_URL = "https://helga-postmammary-nonmutably.ngrok-free.dev/webhook/netlify-form";
// --------------------------------

// Send a form to n8n. Uses a simple form-encoded POST so the browser needs no CORS preflight.
async function sendForm(formEl) {
  const fd = new FormData(formEl);
  if (fd.get("company-website")) return; // honeypot filled: a bot, drop it quietly
  const body = new URLSearchParams();
  body.set("form_name", fd.get("form-name") || formEl.getAttribute("name"));
  body.set("created_at", new Date().toISOString());
  for (const [k, v] of fd) if (k !== "form-name" && k !== "company-website") body.set(k, v);
  await fetch(FORM_URL, { method: "POST", mode: "no-cors", body });
}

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
    await sendForm(cvForm);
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

// Live test runner: loops on its own; visitors can re-run it or inject a bug
const runner = document.querySelector(".runner");
const items = [...document.querySelectorAll("#run-list li")];
const bar = document.getElementById("run-bar"), state = document.getElementById("run-state"), result = document.getElementById("run-result");
const btnAgain = document.getElementById("run-again"), btnBug = document.getElementById("run-bug");
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let runId = 0, loopTimer = null;
function setState(text, cls) { state.textContent = text; state.className = "state" + (cls ? " " + cls : ""); }
async function runSuite(withBug = false, fixed = false) {
  const id = ++runId; clearTimeout(loopTimer);
  btnAgain.disabled = btnBug.disabled = true;
  document.querySelectorAll(".fail-msg").forEach((m) => m.remove());
  items.forEach((li) => { li.className = ""; li.querySelector(".ms").textContent = ""; });
  bar.style.width = "0"; result.classList.remove("show"); setState("running");
  await wait(400); if (id !== runId) return;
  let failed = false;
  for (let i = 0; i < items.length; i++) {
    const li = items[i];
    li.classList.add("active");
    await wait(reduce ? 0 : 600); if (id !== runId) return;
    if (withBug && i === 2) {
      li.classList.replace("active", "fail"); li.querySelector(".ms").textContent = "4920ms";
      const msg = document.createElement("span"); msg.className = "fail-msg"; msg.textContent = "Expected under 2000ms. A slow query was found.";
      li.appendChild(msg); runner.classList.remove("shake"); void runner.offsetWidth; runner.classList.add("shake");
      failed = true;
    } else {
      li.classList.replace("active", "pass"); li.querySelector(".ms").textContent = li.dataset.ms + "ms";
    }
    bar.style.width = ((i + 1) / items.length) * 100 + "%";
  }
  if (failed) {
    setState("1 failed", "bad");
    result.innerHTML = '<b class="bad">1 failed</b> · 4 passed · bug caught before release';
    result.classList.add("show");
    await wait(2200); if (id !== runId) return;
    setState("fixing…");
    await wait(1100); if (id !== runId) return;
    return runSuite(false, true);
  }
  setState("passed", "done");
  result.innerHTML = fixed ? '<b>5 passed</b> · bug fixed and re-tested' : '<b>5 passed</b> · 0 failed · ready to ship';
  result.classList.add("show");
  btnAgain.disabled = btnBug.disabled = false;
  if (!reduce) loopTimer = setTimeout(() => runSuite(false), 6000);
}
btnAgain.addEventListener("click", () => runSuite(false));
btnBug.addEventListener("click", () => runSuite(true));
runSuite();

// Tool ribbon: show how each tool is used
const tip = document.getElementById("tool-tip");
const tipDefault = tip.textContent;
document.querySelectorAll(".track li[data-tip]").forEach((li) => {
  const show = () => { document.querySelectorAll(".track li.on").forEach((x) => x.classList.remove("on")); li.classList.add("on"); tip.innerHTML = ""; const b = document.createElement("b"); b.textContent = li.textContent + ": "; tip.append(b, li.dataset.tip); };
  li.addEventListener("mouseenter", show); li.addEventListener("focus", show); li.addEventListener("click", show);
});
document.querySelector(".ribbon").addEventListener("mouseleave", () => { tip.textContent = tipDefault; document.querySelectorAll(".track li.on").forEach((x) => x.classList.remove("on")); });

// Page "coverage" meter in the nav
const covBar = document.getElementById("cov-bar"), covNum = document.getElementById("cov-num"), cov = document.querySelector(".coverage");
let maxCov = 0;
function updateCoverage() {
  const h = document.documentElement.scrollHeight - innerHeight;
  const pct = h > 0 ? Math.round((scrollY / h) * 100) : 100;
  maxCov = Math.max(maxCov, Math.min(pct, 100));
  covBar.style.width = maxCov + "%"; covNum.textContent = maxCov + "% covered";
  cov.classList.toggle("full", maxCov >= 100);
}
addEventListener("scroll", updateCoverage, { passive: true }); updateCoverage();

// 3D tilt on cards and magnetic main buttons (mouse only)
if (!reduce && matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".tile, .svc").forEach((el) => {
    el.classList.add("tilt");
    const lift = el.classList.contains("svc") ? " translateY(-6px)" : "";
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)${lift}`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
  document.querySelectorAll(".btn-accent").forEach((b) => {
    b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .18}px, ${(e.clientY - r.top - r.height / 2) * .3}px)`; });
    b.addEventListener("pointerleave", () => { b.style.transform = ""; });
  });
}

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

// Submit to n8n without leaving the page; if it can't be reached, offer email instead
const form = document.getElementById("req-form");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  form.classList.add("busy");
  try {
    await sendForm(form);
    form.classList.add("done");
    form.reset();
  } catch {
    const d = form.querySelector("[name=details]").value, svc = form.querySelector("[name=service]").value;
    alertFallback(svc, d);
  } finally {
    form.classList.remove("busy");
  }
});

function alertFallback(svc, details) {
  const t = document.getElementById("toast");
  const href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(svc || "Service request") + "&body=" + encodeURIComponent(details || "");
  t.innerHTML = "";
  t.append("The form couldn't be sent right now. ");
  const a = document.createElement("a"); a.href = href; a.textContent = "Email me at " + EMAIL; t.append(a);
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 9000);
}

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
