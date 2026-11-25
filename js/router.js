/* =========================================================
   SPA Hash-роутер: рендер статей, монтирование виджетов,
   автогенерация оглавления (TOC) и ScrollSpy
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.Router = (function () {
  let currentSlug = "home";
  let tocHeadings = [];

  function getOrderedIds() {
    const ids = [];
    window.GitRescueApp.NAV_TREE.forEach((g) => g.items.forEach((i) => ids.push(i.id)));
    return ids;
  }

  function renderHeroCards(container) {
    container.innerHTML = `
      <div class="hero-grid">
        <a href="#rescue-wizard" class="hero-card">
          <strong>Мастер спасения (SOS)</strong>
          <span>Пошаговая диагностика аварии и готовые команды за 30 секунд.</span>
        </a>
        <a href="#sandbox" class="hero-card">
          <strong>Живая песочница Git</strong>
          <span>Тренируйтесь на реальных командах с SVG-графом без риска.</span>
        </a>
        <a href="#wrong-branch" class="hero-card">
          <strong>Закоммитил в main</strong>
          <span>Визуальный перенос коммитов + конструктор под вашу ветку.</span>
        </a>
        <a href="#reset-vs-revert" class="hero-card">
          <strong>Reset vs Revert</strong>
          <span>Симулятор 3 зон Git: History, Staging и Working Directory.</span>
        </a>
      </div>
    `;
  }

  function mountWidgets(container, doc) {
    container.querySelectorAll(".widget-mount").forEach((el) => {
      const type = el.dataset.widget;
      const param = el.dataset.param;

      if (type === "HERO_CARDS") renderHeroCards(el);
      else if (type === "GRAPH") window.GitRescueApp.GraphSimulator.render(el, param);
      else if (type === "BUILDER") window.GitRescueApp.CommandBuilder.render(el, doc.builder);
      else if (type === "RESCUE_WIZARD") window.GitRescueApp.RescueWizard.render(el);
      else if (type === "TERMINAL_SANDBOX") window.GitRescueApp.TerminalSandbox.render(el);
    });
  }

  function renderToc(headings) {
    const tocList = document.getElementById("tocList");
    tocHeadings = headings;

    if (!headings.length) {
      tocList.innerHTML = `<li class="toc-item"><a style="opacity:0.6; pointer-events:none;">Нет подразделов</a></li>`;
      return;
    }

    tocList.innerHTML = headings.map((h, idx) => `
      <li class="toc-item level-${h.level}">
        <a href="javascript:void(0)" data-toc-id="${h.id}" class="${idx === 0 ? "active" : ""}">${h.text}</a>
      </li>
    `).join("");

    tocList.querySelectorAll("[data-toc-id]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(link.dataset.tocId);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function updateScrollSpy() {
    if (!tocHeadings.length) return;
    let activeId = tocHeadings[0].id;
    for (const h of tocHeadings) {
      const el = document.getElementById(h.id);
      if (el && el.getBoundingClientRect().top <= 120) {
        activeId = h.id;
      }
    }
    document.querySelectorAll("#tocList [data-toc-id]").forEach((a) => {
      a.classList.toggle("active", a.dataset.tocId === activeId);
    });
  }

  function renderFooter(slug) {
    const ids = getOrderedIds();
    const idx = ids.indexOf(slug);
    const prevId = idx > 0 ? ids[idx - 1] : null;
    const nextId = idx >= 0 && idx < ids.length - 1 ? ids[idx + 1] : null;
    const docs = window.GitRescueApp.DOCS_DATA;

    const prevHtml = prevId
      ? `<a href="#${prevId}" class="pager-card prev"><span class="pager-label">← Предыдущий раздел</span><span class="pager-title">${docs[prevId].title}</span></a>`
      : `<div></div>`;
    const nextHtml = nextId
      ? `<a href="#${nextId}" class="pager-card next"><span class="pager-label">Следующий раздел →</span><span class="pager-title">${docs[nextId].title}</span></a>`
      : `<div></div>`;

    document.getElementById("articleFooter").innerHTML = prevHtml + nextHtml;
  }

  function renderRoute() {
    const rawHash = window.location.hash.replace(/^#/, "").split("/")[0];
    const slug = window.GitRescueApp.DOCS_DATA[rawHash] ? rawHash : "home";
    currentSlug = slug;

    const doc = window.GitRescueApp.DOCS_DATA[slug];
    const dangerMap = {
      safe: { cls: "badge-safe", text: "Безопасно" },
      caution: { cls: "badge-caution", text: "Внимание к истории" },
      danger: { cls: "badge-danger", text: "Опасная операция" }
    };
    const dBadge = dangerMap[doc.danger] || dangerMap.safe;

    const parsed = window.GitRescueApp.Markdown.parse(doc.content);
    const container = document.getElementById("articleContainer");

    container.innerHTML = `
      <div class="article-meta">
        <span class="badge badge-category">${doc.category}</span>
        <span class="badge ${dBadge.cls}">${dBadge.text}</span>
        <span class="meta-time">Чтение: ${doc.readTime}</span>
      </div>
      <h1 class="article-title">${doc.title}</h1>
      <p class="article-subtitle">${doc.subtitle}</p>
      <div class="article-tags">
        ${doc.tags.map((t) => `<span class="tag-chip">#${t}</span>`).join("")}
      </div>
      <div class="md-body">${parsed.html}</div>
    `;

    mountWidgets(container, doc);
    renderToc(parsed.headings);
    renderFooter(slug);

    // Обновляем активную ссылку и кнопку "Изучено"
    document.querySelectorAll(".nav-link").forEach((a) => {
      a.classList.toggle("active", a.dataset.slug === slug);
    });
    window.GitRescueApp.App.syncReadButton(slug);
    window.GitRescueApp.App.closeMobileMenu();

    document.title = `${doc.title} — Git Rescue & Docs Hub`;
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function getCurrentSlug() {
    return currentSlug;
  }

  function init() {
    window.addEventListener("hashchange", renderRoute);
    window.addEventListener("scroll", updateScrollSpy, { passive: true });
    renderRoute();
  }

  return { init, renderRoute, getCurrentSlug };
})();