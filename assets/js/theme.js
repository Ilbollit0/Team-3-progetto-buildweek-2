/*
  theme.js — Gabriel: applica tema e accessibilità prima che la pagina si disegni.
  Si carica nell'<head>: senza, con il tema chiaro la pagina lampeggerebbe di scuro.
  Le impostazioni si cambiano dalla finestra "Impostazioni" (common.js, sezione 8).
*/
(() => {
  let settings = {};
  try {
    settings = JSON.parse(localStorage.getItem("epitunes_settings")) ?? {};
  } catch {
    settings = {};
  }
  const root = document.documentElement;
  const theme = settings.theme === "light" ? "light" : "dark";
  root.dataset.theme = theme;
  root.dataset.bsTheme = theme;
  root.classList.toggle("a11y-large-text", Boolean(settings.largeText));
  root.classList.toggle("a11y-contrast", Boolean(settings.contrast));
  root.classList.toggle("a11y-reduce-motion", Boolean(settings.reduceMotion));
  root.classList.toggle("hide-explicit", settings.explicit === false);
})();
