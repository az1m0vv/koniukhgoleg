// Підключено в <head>, щоб установити колір фону до появи сторінки.
const THEME_STORAGE_KEY = "techshop_theme";
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

function applyTheme(themeName) {
  const dark = themeName === "dark";
  document.documentElement.classList.toggle("dark-theme", dark);
  if (document.body) document.body.classList.toggle("dark-theme", dark);

  const button = document.getElementById("themeToggleBtn");
  if (!button) return;
  button.querySelector(".theme-icon").textContent = dark ? "☀️" : "🌙";
  button.querySelector(".theme-text").textContent = dark ? "Світла тема" : "Темна тема";
  button.setAttribute("aria-pressed", dark);
}

function initTheme() {
  let savedTheme;
  try {
    savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  } catch (error) {
    console.warn("Немає доступу до налаштувань теми.", error.name);
  }
  const defaultTheme = systemTheme.matches ? "dark" : "light";
  applyTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : defaultTheme);
}

initTheme();

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  const button = document.getElementById("themeToggleBtn");
  button.addEventListener("click", () => {
    const theme = document.body.classList.contains("dark-theme") ? "light" : "dark";
    applyTheme(theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      console.warn("Не вдалося зберегти тему.", error.name);
    }
  });
});
