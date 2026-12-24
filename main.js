const root = document.documentElement;
const bar = document.querySelector(".bar");
const menu = bar.querySelector(".menu");
const nav = bar.querySelector("nav");
const navigation = [...nav.querySelectorAll("a")];
const languages = [...bar.querySelectorAll("[data-lang-button]")];
const preference = "jwyan-site-language";
const viewer = document.querySelector(".viewer");

// The English fallback and Chinese translation live beside one another in the HTML.
const translatable = [...document.querySelectorAll("[data-zh]")].map(node => ({
  node, en: node.textContent, zh: node.dataset.zh,
}));
const labels = [...document.querySelectorAll("[data-label-zh], [data-alt-zh]")].map(node => {
  const name = node.hasAttribute("data-alt-zh") ? "alt" : "aria-label";
  return { node, name, en: node.getAttribute(name), zh: node.dataset.altZh || node.dataset.labelZh };
});
const description = document.querySelector('meta[name="description"]');
const enTitle = document.title;
const enDescription = description.content;

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}

function setLanguage(lang) {
  const chinese = lang === "zh";
  root.lang = chinese ? "zh-CN" : "en";
  for (const item of translatable) item.node.textContent = item[lang];
  for (const item of labels) item.node.setAttribute(item.name, item[lang]);
  for (const button of languages) {
    button.setAttribute("aria-pressed", String(button.dataset.langButton === lang));
  }
  document.title = chinese ? "颜佳伟 | 阿秒 X 射线与自由电子激光" : enTitle;
  description.content = chinese
    ? "颜佳伟，德国电子同步加速器研究所（DESY）科学家。研究方向包括硬 X 射线阿秒脉冲、X 射线时空整形和种子型自由电子激光。"
    : enDescription;
  setMenu(false);
}

let initial = navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
try {
  const stored = localStorage.getItem(preference);
  if (stored === "zh" || stored === "en") initial = stored;
} catch { /* Private browsing can disable local storage. */ }
setLanguage(initial);

for (const button of languages) {
  button.addEventListener("click", () => {
    const lang = button.dataset.langButton;
    setLanguage(lang);
    try { localStorage.setItem(preference, lang); } catch { /* Optional preference. */ }
  });
}

menu.addEventListener("click", event => {
  const opening = !nav.classList.contains("open");
  setMenu(opening);
  if (opening && event.detail === 0) navigation[0].focus();
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("focusin", event => {
  if (!bar.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});
window.matchMedia("(min-width: 861px)").addEventListener("change", () => setMenu(false));

const sections = navigation.map(link => document.querySelector(link.hash));
let currentSection;
function updateNavigation() {
  const bottom = window.scrollY + window.innerHeight >= root.scrollHeight - 3;
  const line = bar.offsetHeight + Math.min(window.innerHeight * 0.19, 150);
  const position = bottom ? sections.length - 1
    : sections.reduce((last, section, i) => section.getBoundingClientRect().top <= line ? i : last, -1);
  if (position === currentSection) return;
  currentSection = position;
  for (const [i, link] of navigation.entries()) {
    if (i === position) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);

// Each research topic has one matching illustration. On narrow screens the
// illustration stays inside the open topic so it never scrolls out of context.
const topics = [...document.querySelectorAll(".topic")];
const plates = [...document.querySelectorAll(".plate")];
const gallery = document.querySelector(".plates");
const narrow = window.matchMedia("(max-width: 860px)");
let selected = 0;
let visiblePlate = 0;
function showTopic(index) {
  selected = index;
  if (index >= 0) visiblePlate = index;
  topics.forEach((topic, i) => {
    const active = i === selected;
    topic.toggleAttribute("data-current", active);
    topic.querySelector("button").setAttribute("aria-expanded", String(active));
    topic.querySelector(".topic-text").hidden = !active;
    plates[i].hidden = i !== visiblePlate;
  });
}
function arrangeIllustrations() {
  plates.forEach((plate, i) => {
    const target = narrow.matches ? topics[i].querySelector(".topic-text") : gallery;
    target.appendChild(plate);
  });
}
topics.forEach((topic, i) => {
  const button = topic.querySelector("button");
  button.addEventListener("click", () => {
    showTopic(selected === i ? -1 : i);
    if (button.getBoundingClientRect().top < bar.offsetHeight) {
      button.scrollIntoView({ block: "start", behavior: "instant" });
    }
  });
});
function visitAnchor() {
  if (location.hash === "#visuals") {
    if (selected < 0) showTopic(visiblePlate);
    if (narrow.matches) plates[selected].scrollIntoView({ block: "center" });
    return;
  }
  const i = topics.findIndex(topic => "#" + topic.querySelector(".topic-text").id === location.hash);
  if (i !== -1) {
    showTopic(i);
    topics[i].scrollIntoView({ block: "start" });
  }
}
showTopic(selected);
arrangeIllustrations();
narrow.addEventListener("change", arrangeIllustrations);
window.addEventListener("hashchange", visitAnchor);
if (location.hash) requestAnimationFrame(visitAnchor);

for (const plate of plates) {
  plate.querySelector("button").addEventListener("click", () => {
    const source = plate.querySelector("img");
    const large = viewer.querySelector("img");
    large.src = source.src;
    large.alt = source.alt;
    viewer.querySelector("p").textContent = source.alt + " · " + plate.querySelector("cite").textContent;
    viewer.showModal();
  });
}
viewer.querySelector("button").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => {
  if (event.target === viewer) viewer.close();
});

document.querySelector("[data-year]").textContent = new Date().getFullYear();
for (const button of document.querySelectorAll("[data-email-trigger]")) {
  button.addEventListener("click", () => {
    const address = String.fromCharCode(106, 105, 97, 119, 101, 105, 46, 121, 97, 110, 64, 100, 101, 115, 121, 46, 100, 101);
    location.href = "mailto:" + address + "?subject=" + encodeURIComponent("Website contact");
  });
}

// Decorative line drawing. Two Gaussian envelopes set the amplitude of the
// projected curves. The drawing is not a measurement or a simulated field.
function drawPulsePair(canvas) {
  const width = Math.min(2560, Math.round(canvas.clientWidth * window.devicePixelRatio));
  if (!width) return;
  const lines = Math.min(64, Math.max(34, Math.round(width / 9)));
  canvas.width = width;
  canvas.height = Math.round(width * 5 / 8);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(canvas.width / 800, canvas.height / 500);
  ctx.translate(398, 253);
  ctx.rotate(-0.27);
  const ink = ctx.createLinearGradient(-407, 0, 407, 0);
  ink.addColorStop(0, "#11265c00");
  ink.addColorStop(0.125, "#143d9b40");
  ink.addColorStop(0.3, "#122e81");
  ink.addColorStop(0.54, "#0a409c");
  ink.addColorStop(0.78, "#1d58c9");
  ink.addColorStop(0.91, "#1f50b688");
  ink.addColorStop(1, "#164adf00");
  ctx.strokeStyle = ink;
  ctx.lineWidth = 82 / lines;
  const envelope = x => 154 * Math.exp(-(((x + 134) / 91) ** 2))
    + 181 * Math.exp(-(((x - 121) / 93) ** 2));
  for (let i = lines; i >= 0; i--) {
    ctx.beginPath();
    for (let x = -410; x <= 410; x += 1.2) {
      const phase = 0.034 * x + i / lines * Math.PI * 1.02;
      const r = envelope(x);
      ctx.lineTo(x + 0.48 * r * Math.cos(phase), r * Math.sin(phase));
    }
    ctx.globalAlpha = 0.98 - 0.7 * i / lines;
    ctx.stroke();
  }
}
const canvas = document.querySelector(".frontispiece canvas");
drawPulsePair(canvas);
window.addEventListener("resize", () => {
  if (canvas.width !== Math.min(2560, Math.round(canvas.clientWidth * window.devicePixelRatio))) {
    drawPulsePair(canvas);
  }
});
root.classList.add("ready");
updateNavigation();
