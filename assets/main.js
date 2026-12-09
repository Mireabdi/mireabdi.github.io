// Shared behavior for all pages: theme toggle + footer copyright year.
// The anti-flash theme bootstrap (reading localStorage and setting
// data-theme before first paint) stays as a tiny inline <script> in
// each page's <head> on purpose -- it must run synchronously before
// CSS paints, before this deferred file has a chance to load.
(function () {
  "use strict";

  function setCopyrightYear() {
    var yearEl = document.getElementById("copyright-year");
    if (!yearEl) return;
    yearEl.textContent = "© " + new Date().getFullYear() + " Abdi Mire";
  }

  function initThemeToggle() {
    var toggle = document.getElementById("theme-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme") || "light";
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);

      try {
        localStorage.setItem("mireSite.theme", next);
      } catch (e) {
        /* localStorage unavailable (private mode, etc.) -- ignore */
      }

      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", next === "dark" ? "#08090a" : "#ffffff");
    });
  }

  // Collapsible case entries: expand/collapse all, and deep links
  // (page.html#entry-id opens that entry; opening one updates the hash).
  function initCaseEntries() {
    var entries = Array.prototype.slice.call(document.querySelectorAll("details.case-details"));
    if (!entries.length) return;
    var button = document.querySelector("[data-expand-all]");

    function updateButton() {
      if (!button) return;
      var allOpen = entries.every(function (d) { return d.open; });
      button.textContent = allOpen ? "Sulje kaikki" : "Avaa kaikki";
      button.setAttribute("aria-pressed", allOpen ? "true" : "false");
    }

    function openFromHash() {
      var id = decodeURIComponent(location.hash.slice(1));
      if (!id) return;
      var target = document.getElementById(id);
      if (target && target.matches("details.case-details")) {
        target.open = true;
        target.scrollIntoView();
      }
    }

    if (button) {
      button.addEventListener("click", function () {
        var open = !entries.every(function (d) { return d.open; });
        entries.forEach(function (d) { d.open = open; });
        updateButton();
      });
    }

    entries.forEach(function (d) {
      d.addEventListener("toggle", function () {
        updateButton();
        if (!d.id || !window.history.replaceState) return;
        if (d.open) {
          history.replaceState(null, "", "#" + d.id);
        } else if (location.hash === "#" + d.id) {
          history.replaceState(null, "", location.pathname + location.search);
        }
      });
    });

    window.addEventListener("hashchange", openFromHash);
    openFromHash();
    updateButton();
  }

  // Email buttons also copy the address, because a mailto: link does
  // nothing on a computer without a mail handler. The link still opens.
  function initEmailCopy() {
    if (!navigator.clipboard) return;
    var links = document.querySelectorAll('a.btn[href^="mailto:"]');
    if (!links.length) return;

    var status = document.createElement("span");
    status.setAttribute("role", "status");
    status.style.cssText = "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)";
    document.body.appendChild(status);

    links.forEach(function (link) {
      var label = link.textContent;
      var timer;

      function restore() {
        link.textContent = label;
        link.style.minWidth = "";
        link.style.justifyContent = "";
        status.textContent = "";
      }

      link.addEventListener("click", function () {
        var address = link.getAttribute("href").replace("mailto:", "");
        navigator.clipboard.writeText(address).then(function () {
          // Keep the width, so neighbouring buttons do not move.
          link.style.minWidth = link.getBoundingClientRect().width + "px";
          link.style.justifyContent = "center";
          link.textContent = status.textContent = "Osoite kopioitu";
          clearTimeout(timer);
          timer = setTimeout(restore, 2500);
        }, function () {
          /* clipboard refused -- the mailto: link still works */
        });
      });
    });
  }

  document.querySelectorAll("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });

  setCopyrightYear();
  initThemeToggle();
  initCaseEntries();
  initEmailCopy();
})();
