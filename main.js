const root = document.documentElement;
const bar = document.querySelector(".bar");
const menu = bar.querySelector(".menu");
const nav = bar.querySelector("nav");
const preference = "jwyan-site-language";

// English is in the page. The Chinese text sits next to it in data-zh, data-alt-zh or data-label-zh, and
// data-href-zh holds the address of the Chinese page for links to the blog.
const texts = [...document.querySelectorAll("[data-zh]")].map(node => ({
  node, en: node.innerHTML, zh: node.dataset.zh,
}));
const labels = [...document.querySelectorAll("[data-alt-zh], [data-label-zh], [data-href-zh]")].map(node => {
  const name = node.hasAttribute("data-alt-zh") ? "alt" : node.hasAttribute("data-href-zh") ? "href" : "aria-label";
  return { node, name, en: node.getAttribute(name), zh: node.dataset.altZh || node.dataset.hrefZh || node.dataset.labelZh };
});
const description = document.querySelector('meta[name="description"]');
const english = { title: document.title, description: description.content };
const chinese = {
  title: "颜佳伟 | X 射线脉冲操控与阿秒科学",
  description: "颜佳伟，德国 DESY 科学家。从加速器物理和自由电子激光物理出发，实现对 X 射线脉冲的完全操控，用阿秒科学探测和操控物质，并借助人工智能加速这些研究。",
};

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
}

function setLanguage(lang) {
  root.lang = lang === "zh" ? "zh-CN" : "en";
  for (const { node, en, zh } of texts) {
    node.innerHTML = lang === "zh" ? zh : en;
  }
  for (const item of labels) item.node.setAttribute(item.name, item[lang]);
  for (const button of bar.querySelectorAll("[data-lang-button]")) {
    button.setAttribute("aria-pressed", String(button.dataset.langButton === lang));
  }
  const meta = lang === "zh" ? chinese : english;
  document.title = meta.title;
  description.content = meta.description;
  setMenu(false);
}

let initial = navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
try {
  const stored = localStorage.getItem(preference);
  if (stored === "zh" || stored === "en") initial = stored;
} catch { /* Storage can be unavailable in private windows. */ }
if (initial === "zh") setLanguage("zh");

for (const button of bar.querySelectorAll("[data-lang-button]")) {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.langButton);
    try { localStorage.setItem(preference, button.dataset.langButton); } catch { /* Optional. */ }
  });
}

menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    setMenu(false);
    menu.focus();
  }
});

// Mark the section being read.
const links = [...nav.querySelectorAll('a[href^="#"]')];
const sections = links.map(link => document.querySelector(link.hash));
function markSection() {
  const line = bar.offsetHeight + window.innerHeight * 0.25;
  let current = -1;
  sections.forEach((section, i) => { if (section.getBoundingClientRect().top <= line) current = i; });
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);

// Plain-language stories: a link to #read-… opens the dialog with that id, so each story has its own address.
const stories = [...document.querySelectorAll("dialog")];
function showStory() {
  const target = stories.find(story => "#" + story.id === location.hash);
  for (const story of stories) if (story !== target && story.open) story.close();
  if (target && !target.open) {
    target.showModal();
    target.scrollTop = 0;
  }
}
function closeStory(story) {
  story.close();
  if (location.hash === "#" + story.id) history.replaceState(null, "", location.pathname + location.search);
}
for (const story of stories) {
  story.addEventListener("cancel", event => { event.preventDefault(); closeStory(story); });
  story.addEventListener("click", event => {
    if (event.target === story || event.target.closest(".close")) closeStory(story);
  });
}
window.addEventListener("hashchange", showStory);

// The address is assembled here so that it is not in the page source.
const address = ["jiawei.yan", "desy.de"].join("@");
for (const link of document.querySelectorAll("[data-email]")) link.href = "mailto:" + address;

document.querySelector("[data-year]").textContent = new Date().getFullYear();
root.classList.add("ready");
markSection();
showStory();
