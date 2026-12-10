export const THEME_KEY = "4everlift-theme";

// Runs before the page paints so the saved theme never flashes.
// Light (WSU) is the default when nothing has been saved yet.
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");document.documentElement.dataset.theme=t==="dark"?"dark":"light";}catch(e){document.documentElement.dataset.theme="light";}})();`;
