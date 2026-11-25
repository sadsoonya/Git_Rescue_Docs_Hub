/* =========================================================
   Конструктор команд под ситуацию пользователя
   Динамически обновляет bash-команды по полям ввода и чекбоксам
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.CommandBuilder = (function () {
  function render(container, config) {
    if (!config) return;

    const state = {};
    (config.fields || []).forEach((f) => { state[f.id] = f.default; });
    (config.checks || []).forEach((c) => { state[c.id] = Boolean(c.default); });

    const fieldsHtml = (config.fields || []).map((f) => `
      <div class="builder-field">
        <label for="cb-${f.id}">${f.label}</label>
        <input
          id="cb-${f.id}"
          class="builder-input"
          type="${f.type === "number" ? "number" : "text"}"
          min="1"
          value="${window.GitRescueApp.Markdown.escapeHtml(f.default)}"
          data-field="${f.id}"
        />
      </div>
    `).join("");

    const checksHtml = (config.checks || []).map((c) => `
      <label class="builder-check">
        <input type="checkbox" data-check="${c.id}" ${c.default ? "checked" : ""} />
        <span>${c.label}</span>
      </label>
    `).join("");

    container.innerHTML = `
      <div class="widget-card">
        <div class="widget-header">
          <div class="widget-title">${config.title || "Конструктор команд"}</div>
          <span class="widget-tag">Интерактивно</span>
        </div>
        <div class="builder-body">
          <div class="builder-grid">${fieldsHtml}</div>
          ${checksHtml ? `<div class="builder-checks">${checksHtml}</div>` : ""}
          <div class="builder-output" data-output></div>
        </div>
      </div>
    `;

    const outputEl = container.querySelector("[data-output]");

    function updateOutput() {
      const res = config.generate(state);
      const warnHtml = res.warning
        ? `<div class="builder-warning"><strong>Внимание:</strong> ${window.GitRescueApp.Markdown.escapeHtml(res.warning)}</div>`
        : "";
      outputEl.innerHTML = warnHtml + window.GitRescueApp.Markdown.renderCodeBlock("bash", res.commands);
    }

    container.querySelectorAll("[data-field]").forEach((input) => {
      input.addEventListener("input", (e) => {
        state[e.target.dataset.field] = e.target.value;
        updateOutput();
      });
    });

    container.querySelectorAll("[data-check]").forEach((chk) => {
      chk.addEventListener("change", (e) => {
        state[e.target.dataset.check] = e.target.checked;
        updateOutput();
      });
    });

    updateOutput();
  }

  return { render };
})();