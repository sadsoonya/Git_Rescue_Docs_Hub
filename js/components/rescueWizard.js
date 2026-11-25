/* =========================================================
   Пошаговый «Мастер спасения» (интерактивное дерево решений)
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.RescueWizard = (function () {
  function render(container) {
    const tree = window.GitRescueApp.RESCUE_WIZARD;
    const history = ["start"];

    function paint() {
      const nodeKey = history[history.length - 1];
      const node = tree[nodeKey];
      const stepNum = history.length;

      let bodyHtml = "";

      if (node.result) {
        const badgeClass =
          node.risk === "danger" ? "badge-danger" :
          node.risk === "caution" ? "badge-caution" : "badge-safe";

        bodyHtml = `
          <div style="margin-bottom: 12px;">
            <span class="badge ${badgeClass}">${node.riskLabel}</span>
          </div>
          <h3 class="wizard-question">${node.title}</h3>
          <p style="color: var(--text-secondary); margin-top: -6px;">${node.summary}</p>
          ${window.GitRescueApp.Markdown.renderCodeBlock("bash", node.commands)}
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
            <a href="#${node.articleSlug}" class="nav-pill-btn">Открыть подробный разбор и симулятор →</a>
            <button type="button" class="wizard-reset-btn" data-restart>Решить другую проблему</button>
          </div>
        `;
      } else {
        const optionsHtml = node.options.map((opt, idx) => `
          <button type="button" class="wizard-option" data-next="${opt.next}">
            <strong>${idx + 1}. ${opt.label}</strong>
            <span>${opt.desc}</span>
          </button>
        `).join("");

        bodyHtml = `
          <h3 class="wizard-question">${node.question}</h3>
          <div class="wizard-options">${optionsHtml}</div>
        `;
      }

      container.innerHTML = `
        <div class="widget-card">
          <div class="widget-header">
            <div class="widget-title">Диагностика проблемы Git</div>
            <span class="widget-tag">Шаг ${stepNum}</span>
          </div>
          <div class="wizard-body">
            <div class="wizard-breadcrumb">
              <span>${node.result ? "Решение готово" : "Выберите подходящий вариант"}</span>
              <div style="display:flex; gap:8px;">
                ${history.length > 1 ? '<button type="button" class="wizard-reset-btn" data-back>← Назад</button>' : ""}
                ${history.length > 1 ? '<button type="button" class="wizard-reset-btn" data-restart>Сначала</button>' : ""}
              </div>
            </div>
            ${bodyHtml}
          </div>
        </div>
      `;

      container.querySelectorAll("[data-next]").forEach((btn) => {
        btn.addEventListener("click", () => {
          history.push(btn.dataset.next);
          paint();
        });
      });

      const backBtn = container.querySelector("[data-back]");
      if (backBtn) {
        backBtn.addEventListener("click", () => {
          if (history.length > 1) history.pop();
          paint();
        });
      }

      container.querySelectorAll("[data-restart]").forEach((btn) => {
        btn.addEventListener("click", () => {
          history.length = 0;
          history.push("start");
          paint();
        });
      });
    }

    paint();
  }

  return { render };
})();