/* =========================================================
   Модальное окно мгновенного поиска (Ctrl+K / Cmd+K)
   Поддерживает поиск по заголовкам, тегам, командам и тексту
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.SearchModal = (function () {
  let modal, input, resultsEl, selectedIdx = 0, currentMatches = [];

  function escapeRegex(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function highlight(text, query) {
    const safe = window.GitRescueApp.Markdown.escapeHtml(text);
    if (!query) return safe;
    const re = new RegExp(`(${escapeRegex(query)})`, "gi");
    return safe.replace(re, "<mark>$1</mark>");
  }

  function getSnippet(content, query) {
    const clean = content
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/[`#*>\-|]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!query) return clean.slice(0, 120) + "...";
    const idx = clean.toLowerCase().indexOf(query.toLowerCase());
    if (idx === -1) return clean.slice(0, 120) + "...";
    const start = Math.max(0, idx - 40);
    return (start > 0 ? "..." : "") + clean.slice(start, start + 130) + "...";
  }

  function renderResults(query) {
    const q = query.trim().toLowerCase();
    const docs = Object.values(window.GitRescueApp.DOCS_DATA);

    currentMatches = docs.filter((doc) => {
      if (!q) return true;
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.subtitle.toLowerCase().includes(q) ||
        doc.tags.some((t) => t.toLowerCase().includes(q)) ||
        doc.content.toLowerCase().includes(q)
      );
    });

    selectedIdx = 0;

    if (!currentMatches.length) {
      resultsEl.innerHTML = `<div class="search-empty">Ничего не найдено по запросу «${window.GitRescueApp.Markdown.escapeHtml(query)}». Попробуйте: reset, reflog, push, bisect.</div>`;
      return;
    }

    resultsEl.innerHTML = currentMatches.map((doc, idx) => `
      <a href="#${doc.id}" class="search-item ${idx === 0 ? "selected" : ""}" data-idx="${idx}">
        <div class="search-item-head">
          <span>${highlight(doc.title, q)}</span>
          <span class="search-item-cat">${doc.category}</span>
        </div>
        <div class="search-item-snippet">${highlight(getSnippet(doc.content, q), q)}</div>
      </a>
    `).join("");

    resultsEl.querySelectorAll(".search-item").forEach((el) => {
      el.addEventListener("click", () => close());
    });
  }

  function updateSelection() {
    resultsEl.querySelectorAll(".search-item").forEach((el, idx) => {
      el.classList.toggle("selected", idx === selectedIdx);
      if (idx === selectedIdx) el.scrollIntoView({ block: "nearest" });
    });
  }

  function open() {
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    input.value = "";
    renderResults("");
    setTimeout(() => input.focus(), 10);
  }

  function close() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function init() {
    modal = document.getElementById("searchModal");
    input = document.getElementById("searchInput");
    resultsEl = document.getElementById("searchResults");

    document.getElementById("searchTrigger").addEventListener("click", open);
    document.getElementById("searchBackdrop").addEventListener("click", close);

    input.addEventListener("input", (e) => renderResults(e.target.value));

    input.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        if (currentMatches.length) {
          selectedIdx = (selectedIdx + 1) % currentMatches.length;
          updateSelection();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (currentMatches.length) {
          selectedIdx = (selectedIdx - 1 + currentMatches.length) % currentMatches.length;
          updateSelection();
        }
      } else if (e.key === "Enter" && currentMatches[selectedIdx]) {
        e.preventDefault();
        window.location.hash = `#${currentMatches[selectedIdx].id}`;
        close();
      }
    });

    // Горячая клавиша Ctrl+K / Cmd+K (работает на любой раскладке через e.code)
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyK") {
        e.preventDefault();
        modal.classList.contains("open") ? close() : open();
      } else if (e.key === "Escape" && modal.classList.contains("open")) {
        close();
      }
    });
  }

  return { init, open, close };
})();