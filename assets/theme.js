// Asettaa teeman ennen sivun piirtämistä. Ladataan <head>-osiossa ilman defer-määrettä.
(function () {
  var theme = "light";
  try {
    theme = localStorage.getItem("mireSite.theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  } catch (e) {}
  document.documentElement.setAttribute("data-theme", theme);
  document.write('<meta name="theme-color" content="' + (theme === "dark" ? "#08090a" : "#ffffff") + '">');
})();
