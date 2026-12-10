"use strict";

const isEnglish = document.documentElement.lang === "en";
const indicator = document.querySelector(".reading i");
const homeLink = document.querySelector('.header-inner nav a[href="#top"]');
const aboutLink = document.querySelector('.header-inner nav a[href="#company"]');
const languageLink = document.querySelector("[data-language]");
const company = document.querySelector("#company");
let frame = 0;
let currentLink;

function drawProgress() {
  frame = 0;
  const height = document.documentElement.scrollHeight - innerHeight;
  const progress = Math.min(1, Math.max(0, scrollY / (height || 1)));
  indicator.style.setProperty("--progress", String(progress));

  const threshold = document.querySelector(".site-head").offsetHeight + 48;
  const nextLink = company.getBoundingClientRect().top <= threshold ? aboutLink : homeLink;
  if (nextLink === currentLink) return;
  currentLink?.removeAttribute("aria-current");
  nextLink.setAttribute("aria-current", "location");
  currentLink = nextLink;
}
function updateProgress() {
  if (!frame) frame = requestAnimationFrame(drawProgress);
}
addEventListener("scroll", updateProgress, {passive: true});
addEventListener("resize", updateProgress);
document.addEventListener("toggle", updateProgress, true);
updateProgress();

languageLink.addEventListener("click", () => {
  const destination = new URL(languageLink.href);
  destination.hash = location.hash;
  languageLink.href = destination.href;
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("revealed");
      observer.unobserve(entry.target);
    }
  }, {threshold: .18});
  document.querySelectorAll("[data-reveal]").forEach(item => observer.observe(item));
}

const copy = document.querySelector("[data-copy]");
const value = document.querySelector("#wechat-value");
const status = document.querySelector("#wechat-status");
copy.hidden = false;
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(value.textContent);
    status.textContent = isEnglish ? "WeChat ID copied" : "微信号已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(value);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = isEnglish ? "WeChat ID selected for copying" : "微信号已选中，可手动复制";
  }
});

