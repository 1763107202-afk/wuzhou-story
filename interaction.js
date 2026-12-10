"use strict";

const isEnglish = document.documentElement.lang === "en";
const profilePage = document.body.dataset.page === "profile";
const profileSections = new Set(["#yard", "#building", "#fleet", "#records", "#contact"]);

if (!profilePage && profileSections.has(location.hash)) {
  location.replace((isEnglish ? "company-en.html" : "company.html") + location.hash);
}

if (profilePage) {
  const indicator = document.querySelector(".reading i");
  let frame = 0;
  function drawProgress() {
    frame = 0;
    const height = document.documentElement.scrollHeight - innerHeight;
    const percent = Math.min(1, Math.max(0, scrollY / (height || 1)));
    indicator.style.setProperty("--progress", String(percent));
  }
  function updateProgress() {
    if (!frame) frame = requestAnimationFrame(drawProgress);
  }
  addEventListener("scroll", updateProgress, {passive: true});
  addEventListener("resize", updateProgress);
  document.addEventListener("toggle", updateProgress, true);
  updateProgress();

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
}

