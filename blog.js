const root = document.documentElement;
const menu = document.querySelector(".menu");
const nav = document.querySelector(".bar nav");

function setMenu(open) {
  menu.setAttribute("aria-expanded", String(open));
  nav.classList.toggle("open", open);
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

// The home page keeps both languages at one address, so tell it which one the reader is using here.
for (const link of document.querySelectorAll(".masthead a")) {
  link.addEventListener("click", () => {
    const lang = link.lang || root.lang;
    try { localStorage.setItem("jwyan-site-language", lang.startsWith("zh") ? "zh" : "en"); } catch { /* Optional. */ }
  });
}

// The address is assembled here so that it is not in the page source.
const address = ["jiawei.yan", "desy.de"].join("@");
for (const link of document.querySelectorAll("[data-email]")) link.href = "mailto:" + address;

document.querySelector("[data-year]").textContent = new Date().getFullYear();
root.classList.add("ready");
