// ---- Edit these two values ----
// Paste your Google Drive CV share link here (Share > Anyone with the link > Viewer).
const CV_URL = "";
const EMAIL = "aymanel-gendy@hotmail.com";
// --------------------------------

document.documentElement.classList.add("js");

// Email links
const mailto = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Service request");
document.querySelectorAll("#mail-link, #mail-link-2").forEach((a) => (a.href = mailto));

// CV links: disabled until a link is set
document.querySelectorAll("#cv-link, #cv-link-2").forEach((a) => {
  if (CV_URL) {
    a.href = CV_URL;
  } else {
    a.setAttribute("aria-disabled", "true");
    a.removeAttribute("href");
    a.title = "CV link coming soon";
  }
});

// Year
document.getElementById("year").textContent = new Date().getFullYear();

// Test run: reveal lines one by one
const run = document.querySelector(".run");
if (run) {
  run.querySelectorAll(".line").forEach((l, i) => (l.style.transitionDelay = 250 + i * 180 + "ms"));
  requestAnimationFrame(() => setTimeout(() => run.classList.add("go"), 60));
}

// Service "Request" buttons prefill the form
const select = document.getElementById("f-service");
document.querySelectorAll(".pick").forEach((btn) => {
  btn.addEventListener("click", () => {
    select.value = btn.dataset.service;
    document.getElementById("request").scrollIntoView({ behavior: "smooth" });
    select.classList.remove("flash");
    void select.offsetWidth;
    select.classList.add("flash");
    setTimeout(() => document.getElementById("f-name").focus({ preventScroll: true }), 600);
  });
});

// Highlight current section in the side index
const links = [...document.querySelectorAll(".index a")];
const byId = Object.fromEntries(links.map((a) => [a.getAttribute("href").slice(1), a]));
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.remove("on"));
        byId[e.target.id]?.classList.add("on");
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
Object.keys(byId).forEach((id) => {
  const el = document.getElementById(id);
  if (el) io.observe(el);
});
