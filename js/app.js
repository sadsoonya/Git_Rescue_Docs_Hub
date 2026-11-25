/* =========================================================
   Инициализация приложения: меню, тема, копирование кода,
   трекер прогресса (localStorage), Toast-уведомления
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.App = (function () {
  const STORAGE_READ_KEY = "git_rescue_read_articles_v1";
  const STORAGE_THEME_KEY = "git_rescue_theme_v1";

  function getReadSet() {
    try {
      return new Set(JSON.parse(localStorage.getItem(STORAGE_READ_KEY) || "[]"));
    } catch {
      return new Set();
    }
  }

  function saveReadSet(set) {
    localStorage.setItem(STORAGE_READ_KEY, JSON.stringify(Array.from(set)));
  }

  function showToast(message) {
    const box = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    box.appendChild(el);
    setTimeout(() => el.remove(), 2400);
  }

  function renderSidebar() {
    const navEl = document.getElementById("navTree");
    const readSet = getReadSet();
    let total = 0;

    navEl.innerHTML = window.GitRescueApp.NAV_TREE.map((group) => {
      total += group.items.length;
      const itemsHtml = group.items.map((item) => `
        <li>
          <a href="#${item.id}" class="nav-link" data-slug="${item.id}">
            <span>${item.title}</span>
            ${readSet.has(item.id) ? '<span class="nav-read-dot" title="Изучено">✓</span>' : ""}
          </a>
        </li>
      `).join("");

      return `
        <div class="nav-group">
          <button class="nav-group-toggle" type="button">
            <span>${group.group}</span>
            <span class="chevron">▾</span>
          </button>
          <ul class="nav-items">${itemsHtml}</ul>
        </div>
      `;
    }).join("");

    navEl.querySelectorAll(".nav-group-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        btn.closest(".nav-group").classList.toggle("collapsed");
      });
    });

    // Прогресс изучения
    const doneCount = readSet.size;
    const pct = total ? Math.round((doneCount / total) * 100) : 0;
    document.getElementById("masteryPercent").textContent = `${pct}%`;
    document.getElementById("masteryFill").style.width = `${pct}%`;
    document.getElementById("masteryMeta").textContent = `${doneCount} из ${total} разделов`;

    // Подсвечиваем текущую страницу после перерисовки
    const slug = window.GitRescueApp.Router.getCurrentSlug();
    navEl.querySelectorAll(".nav-link").forEach((a) => {
      a.classList.toggle("active", a.dataset.slug === slug);
    });
  }

  function syncReadButton(slug) {
    const btn = document.getElementById("markReadBtn");
    const isRead = getReadSet().has(slug);
    btn.classList.toggle("is-done", isRead);
    btn.textContent = isRead ? "✓ Раздел изучен" : "Отметить как изученное";
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME_KEY) || "dark";
    document.documentElement.setAttribute("data-theme", saved);

    const toggle = () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(STORAGE_THEME_KEY, next);
    };

    document.getElementById("themeToggle").addEventListener("click", toggle);
    document.addEventListener("keydown", (e) => {
      if (e.altKey && e.code === "KeyT") {
        e.preventDefault();
        toggle();
      }
    });
  }

  function initCopyDelegation() {
    document.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-copy]");
      if (!btn) return;
      const code = btn.closest(".code-block")?.querySelector("code")?.textContent || "";
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      btn.classList.add("copied");
      btn.textContent = "Скопировано!";
      showToast("Команда скопирована в буфер обмена");
      setTimeout(() => {
        btn.classList.remove("copied");
        btn.textContent = "Копировать";
      }, 1600);
    });
  }

  function initReadingProgress() {
    const bar = document.getElementById("readingProgress");
    window.addEventListener("scroll", () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
      bar.style.width = `${pct}%`;
    }, { passive: true });
  }

  function closeMobileMenu() {
    document.getElementById("sidebarLeft").classList.remove("open");
    document.getElementById("sidebarOverlay").classList.remove("open");
  }

  function initMobileMenu() {
    const left = document.getElementById("sidebarLeft");
    const overlay = document.getElementById("sidebarOverlay");
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      left.classList.toggle("open");
      overlay.classList.toggle("open");
    });
    overlay.addEventListener("click", closeMobileMenu);
  }

  function boot() {
    initTheme();
    initCopyDelegation();
    initReadingProgress();
    initMobileMenu();
    renderSidebar();

    document.getElementById("markReadBtn").addEventListener("click", () => {
      const slug = window.GitRescueApp.Router.getCurrentSlug();
      const set = getReadSet();
      if (set.has(slug)) {
        set.delete(slug);
        showToast("Отметка о прочтении снята");
      } else {
        set.add(slug);
        showToast("Раздел добавлен в изученные!");
      }
      saveReadSet(set);
      renderSidebar();
      syncReadButton(slug);
    });

    document.getElementById("printBtn").addEventListener("click", () => window.print());

    window.GitRescueApp.SearchModal.init();
    window.GitRescueApp.Router.init();
  }

  document.addEventListener("DOMContentLoaded", boot);

  return { syncReadButton, closeMobileMenu, showToast };
})();