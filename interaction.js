"use strict";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const header = document.querySelector(".site-head");
const menu = header.querySelector(".menu");
const nav = header.querySelector("nav");
const links = [...nav.querySelectorAll("a")];
const chapters = links.map(link => document.querySelector(link.hash));
const progress = header.querySelector(".reading i");

function showMenu(open) {
  nav.toggleAttribute("data-open", open);
  menu.setAttribute("aria-expanded", String(open));
}
header.dataset.enhanced = "";
menu.hidden = false;
menu.addEventListener("click", () => showMenu(!nav.hasAttribute("data-open")));
links.forEach(link => link.addEventListener("click", () => showMenu(false)));
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.hasAttribute("data-open")) {
    showMenu(false);
    menu.focus();
  }
});

let scrollFrame = 0;
let activeChapter = -1;
function updateScroll() {
  scrollFrame = 0;
  const height = document.documentElement.scrollHeight - innerHeight;
  progress.style.setProperty("--progress", String(Math.max(0, Math.min(1, scrollY / (height || 1)))));
  const marker = Math.min(innerHeight * 0.38, 220);
  const next = scrollY > 0 && scrollY >= height - 3
    ? chapters.length - 1
    : chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= marker);
  if (next === activeChapter) return;
  activeChapter = next;
  links.forEach((link, index) => {
    if (index === next) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
function queueScroll() {
  if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
}
addEventListener("scroll", queueScroll, {passive: true});
addEventListener("resize", queueScroll);
document.addEventListener("toggle", queueScroll, true);
queueScroll();

function animateElement(element, className) {
  if (reducedMotion.matches) return;
  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function bindImageOptions(buttons, photo, caption, views) {
  let selected = 0;
  let request = 0;
  buttons.forEach((button, index) => {
    button.setAttribute("aria-pressed", String(index === 0));
    button.addEventListener("click", async () => {
      const id = ++request;
      if (selected === index) return;

      const [file, label, alt = label] = views[index];
      const src = "assets/" + file + ".webp";
      const replacement = new Image();
      replacement.src = src;
      try {
        await replacement.decode();
      } catch {
        return;
      }
      if (id !== request) return;
      selected = index;
      photo.src = src;
      photo.alt = alt;
      photo.classList.toggle("planning", file === "yard");
      caption.textContent = label;
      buttons.forEach((item, position) => item.setAttribute("aria-pressed", String(position === index)));
      animateElement(photo, "image-change");
    });
  });
}

const gallery = document.querySelector("[data-gallery]");
gallery.querySelector(".yard-controls").hidden = false;
bindImageOptions(
  [...gallery.querySelectorAll("[data-view]")],
  gallery.querySelector("[data-yard-image]"),
  gallery.querySelector("[data-yard-caption]"),
  [
    ["yard-real", "沿河生产基地实景", "从灌河侧鸟瞰厂区生产车间与船台"],
    ["yard", "厂区规划全景", "五洲生产基地规划全景，包括修订后的沿河船台与延伸轨道梁"],
    ["harbor-real", "沿河船台区", "从灌河水侧俯瞰五洲沿岸船台"],
    ["cranes", "大型门式起重机与在建船体", "五洲大型门式起重机下并列的在建船体"],
    ["admin", "五洲船舶重工办公区", "五洲船舶重工办公楼及前广场"]
  ]
);

bindImageOptions(
  [...document.querySelectorAll("[data-process] button")],
  document.querySelector("[data-process-image]"),
  document.querySelector("[data-process-caption]"),
  [
    ["preprocess", "钢材预处理车间"],
    ["indoor", "室内拼装区"],
    ["coating", "喷涂车间"],
    ["assembly", "大型船舶建造现场"]
  ]
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({isIntersecting, target}) => {
      if (!isIntersecting) return;
      target.classList.add("revealed");
      observer.unobserve(target);
    });
  }, {threshold: .13});
  document.querySelectorAll("[data-reveal]").forEach(section => observer.observe(section));
}

const fleet = [
  ["大型散货船", "76,000", "DWT", "224.9", "32.25", "19.7", "面向远洋干散货运输。"],
  ["MR 型油化船", "50,000", "DWT", "182.75", "32.2", "19.10", "面向成品油、液体化工品运输。"],
  ["LNG 集装箱船", "488", "TEU", "140.19", "20", "10.5", "面向支线集装箱运输的清洁动力船型。"],
  ["天翼领航者号", "112", "米级", "115.8", "24", "12", "海上布缆船，服务海底线缆敷设。"],
  ["集装箱船", "3,100", "TEU", "222.0", "32.2", "13.7", "面向集装箱班轮运输。"]
];
const deck = document.querySelector("[data-deck]");
const stage = deck.querySelector(".deck-stage");
const sheets = [...stage.querySelectorAll(".sheet")];
const choices = [...deck.querySelectorAll(".deck-choices button")];
const enlarge = deck.querySelector(".enlarge-ship");
const description = deck.querySelector(".deck-detail");
const capacity = description.querySelector(".ship-capacity");
const figure = capacity.firstChild;
const unit = capacity.querySelector("small");
let boat = 0;
let pointerStart;
let suppressClickUntil = 0;

function updateDeck() {
  sheets.forEach((sheet, index) => {
    const offset = (index - boat + fleet.length + 2) % fleet.length - 2;
    sheet.dataset.slot = offset === 0 ? "0" : offset === 1 ? "1" : offset === -1 ? "2" : "3";
    sheet.tabIndex = index === boat ? 0 : -1;
    sheet.setAttribute("aria-hidden", String(index !== boat));
    choices[index].setAttribute("aria-pressed", String(index === boat));
  });
}
function selectBoat(index) {
  boat = (index + fleet.length) % fleet.length;
  const [title, amount, measure, length, width, depth, copy] = fleet[boat];
  description.querySelector("h3").textContent = title;
  figure.data = amount + " ";
  unit.textContent = measure;
  description.querySelector(".ship-traits").textContent =
    "总长 " + length + " 米 · 型宽 " + width + " 米 · 型深 " + depth + " 米";
  description.querySelector(".ship-description").textContent = copy;
  animateElement(description, "deck-change");
  updateDeck();
}
const dialog = document.querySelector(".photo-dialog");
const dialogPhoto = dialog.querySelector("img");
const dialogTitle = dialog.querySelector("h2");
const dialogCount = dialog.querySelector(".photo-count");
const primaryPhotos = sheets.map(sheet => [
  sheet.querySelector("img").getAttribute("src"),
  sheet.querySelector("figcaption").textContent
]);
const extraLinks = [...document.querySelectorAll("[data-photo]")];
const extraPhotos = extraLinks.map(link => [
  link.getAttribute("href"),
  link.querySelector("img").alt
]);
let openedPhotos;
let activePhoto = 0;

function showPhoto(index) {
  activePhoto = (index + openedPhotos.length) % openedPhotos.length;
  const [src, title] = openedPhotos[activePhoto];
  dialogPhoto.src = src;
  dialogTitle.textContent = title;
  dialogCount.textContent = (activePhoto + 1) + " / " + openedPhotos.length;
  animateElement(dialogPhoto, "image-change");
}
function openPhotos(photos, index) {
  openedPhotos = photos;
  showPhoto(index);
  dialog.showModal();
}
dialog.querySelector(".previous").addEventListener("click", () => showPhoto(activePhoto - 1));
dialog.querySelector(".next").addEventListener("click", () => showPhoto(activePhoto + 1));
dialog.addEventListener("keydown", event => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  showPhoto(activePhoto + (event.key === "ArrowRight" ? 1 : -1));
});
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
extraLinks.forEach((link, index) => {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    openPhotos(extraPhotos, index);
  });
});
function openActiveBoat() {
  openPhotos(primaryPhotos, boat);
}
sheets.forEach((sheet, index) => {
  sheet.setAttribute("role", "button");
  sheet.setAttribute("aria-label", "查看" + primaryPhotos[index][1] + "大图");
  sheet.setAttribute("aria-haspopup", "dialog");
  sheet.addEventListener("click", () => {
    if (performance.now() >= suppressClickUntil) openActiveBoat();
  });
  sheet.addEventListener("keydown", event => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    openActiveBoat();
  });
  choices[index].addEventListener("click", () => selectBoat(index));
});
deck.querySelectorAll(".deck-buttons, .deck-choices").forEach(control => { control.hidden = false; });
deck.querySelectorAll("[data-step]").forEach(button => {
  button.addEventListener("click", () => selectBoat(boat + Number(button.dataset.step)));
});
enlarge.addEventListener("click", openActiveBoat);
deck.addEventListener("keydown", event => {
  if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
  event.preventDefault();
  const sheetHadFocus = stage.contains(document.activeElement);
  selectBoat(boat + (event.key === "ArrowRight" ? 1 : -1));
  if (sheetHadFocus) sheets[boat].focus({preventScroll: true});
});
stage.addEventListener("pointerdown", event => {
  if (event.pointerType === "touch") pointerStart = {x: event.clientX, y: event.clientY};
});
stage.addEventListener("pointercancel", () => { pointerStart = undefined; });
stage.addEventListener("pointerup", event => {
  if (!pointerStart) return;
  const dx = event.clientX - pointerStart.x;
  const dy = event.clientY - pointerStart.y;
  pointerStart = undefined;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
    suppressClickUntil = performance.now() + 350;
    selectBoat(boat + (dx < 0 ? 1 : -1));
  }
});
const seeLNG = document.querySelector("[data-see-lng]");
seeLNG.hidden = false;
seeLNG.addEventListener("click", () => {
  selectBoat(2);
  deck.scrollIntoView({block: "start", behavior: reducedMotion.matches ? "instant" : "smooth"});
  sheets[2].focus({preventScroll: true});
});
updateDeck();

const filters = [...document.querySelectorAll("[data-filter]")];
const records = [...document.querySelectorAll("tr[data-group]")];
document.querySelector(".table-filters").hidden = false;
filters.forEach(button => {
  button.addEventListener("click", () => {
    filters.forEach(option => option.setAttribute("aria-pressed", String(option === button)));
    records.forEach(row => {
      row.hidden = button.dataset.filter !== "all" && row.dataset.group !== button.dataset.filter;
    });
    document.querySelector(".table-wrap").scrollTop = 0;
  });
});

const wechatButton = document.querySelector("[data-copy-wechat]");
wechatButton.hidden = false;
wechatButton.addEventListener("click", async () => {
  const value = document.querySelector("#wechat-value");
  const status = document.querySelector("#wechat-status");
  try {
    await navigator.clipboard.writeText(value.textContent);
    status.textContent = "微信号已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(value);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = "微信号已选中，可手动复制";
  }
});

