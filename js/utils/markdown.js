/* =========================================================
   Легковесный парсер Markdown -> HTML (без внешних библиотек)
   Поддерживает: заголовки с ID для TOC, код-блоки с копированием,
   таблицы, callouts ([!TIP], [!WARNING], [!DANGER]), списки, виджеты
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.Markdown = (function () {
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&")
      .replace(/</g, "<")
      .replace(/>/g, ">")
      .replace(/"/g, "''");
  }

  function slugify(text) {
    return text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, "")
      .trim()
      .replace(/\s+/g, "-") || "section";
  }

  function parseInline(text) {
    let out = escapeHtml(text);
    // Inline code
    out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
    // Bold
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    // Italic
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    // Links [text](url)
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return out;
  }

  function renderCodeBlock(lang, code) {
    const safeLang = escapeHtml(lang || "bash");
    const safeCode = escapeHtml(code.trimEnd());
    return `
      <div class="code-block">
        <div class="code-header">
          <span>${safeLang}</span>
          <button class="copy-btn" type="button" data-copy>Копировать</button>
        </div>
        <pre><code>${safeCode}</code></pre>
      </div>
    `;
  }

  function parse(markdown) {
    const lines = markdown.replace(/\r\n/g, "\n").split("\n");
    const html = [];
    const headings = [];
    const usedIds = {};

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Плейсхолдеры виджетов: <!-- WIDGET:TYPE:PARAM -->
      const widgetMatch = trimmed.match(/^<!--\s*WIDGET:([A-Z0-9_]+)(?::([a-z0-9-]+))?\s*-->$/i);
      if (widgetMatch) {
        const type = widgetMatch[1];
        const param = widgetMatch[2] || "";
        html.push(`<div class="widget-mount" data-widget="${type}" data-param="${param}"></div>`);
        i++;
        continue;
      }

      // Блок кода ```lang
      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim();
        const codeLines = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i++;
        }
        i++; // пропуск закрывающих ```
        html.push(renderCodeBlock(lang, codeLines.join("\n")));
        continue;
      }

      // Заголовки ## и ###
      const headingMatch = trimmed.match(/^(#{2,3})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const rawTitle = headingMatch[2].trim();
        let id = slugify(rawTitle);
        if (usedIds[id]) {
          usedIds[id]++;
          id = `${id}-${usedIds[id]}`;
        } else {
          usedIds[id] = 1;
        }
        headings.push({ level, id, text: rawTitle.replace(/`/g, "") });
        html.push(`<h${level} id="${id}">${parseInline(rawTitle)}</h${level}>`);
        i++;
        continue;
      }

      // Callouts & Blockquotes (> [!TIP] / > [!WARNING] / > [!DANGER])
      if (trimmed.startsWith(">")) {
        const quoteLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i++;
        }
        let variant = "info";
        let title = "Заметка";
        const first = quoteLines[0] || "";
        const typeMatch = first.match(/^\[!(TIP|WARNING|DANGER|INFO)\]$/i);
        if (typeMatch) {
          const kind = typeMatch[1].toUpperCase();
          quoteLines.shift();
          if (kind === "TIP") { variant = "tip"; title = "Совет"; }
          if (kind === "WARNING") { variant = "warning"; title = "Внимание"; }
          if (kind === "DANGER") { variant = "danger"; title = "Опасная зона"; }
        }
        html.push(`
          <div class="callout callout-${variant}">
            <div class="callout-title">${title}</div>
            <div>${parseInline(quoteLines.join(" "))}</div>
          </div>
        `);
        continue;
      }

      // Таблицы Markdown
      if (trimmed.startsWith("|") && i + 1 < lines.length && lines[i + 1].trim().startsWith("|")) {
        const tableLines = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tableLines.push(lines[i].trim());
          i++;
        }
        const splitRow = (r) => r.slice(1, -1).split("|").map((c) => c.trim());
        const headers = splitRow(tableLines[0]);
        const bodyRows = tableLines.slice(2).map(splitRow);

        const thead = `<thead><tr>${headers.map((h) => `<th>${parseInline(h)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${bodyRows.map((row) => `<tr>${row.map((c) => `<td>${parseInline(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
        html.push(`<div class="md-table-wrap"><table class="md-table">${thead}${tbody}</table></div>`);
        continue;
      }

      // Маркированный список
      if (/^[-*]\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
          i++;
        }
        html.push(`<ul>${items.map((it) => `<li>${parseInline(it)}</li>`).join("")}</ul>`);
        continue;
      }

      // Нумерованный список
      if (/^\d+\.\s+/.test(trimmed)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
          items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
          i++;
        }
        html.push(`<ol>${items.map((it) => `<li>${parseInline(it)}</li>`).join("")}</ol>`);
        continue;
      }

      // Обычный параграф
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("```") &&
        !lines[i].trim().startsWith("#") &&
        !lines[i].trim().startsWith(">") &&
        !lines[i].trim().startsWith("|") &&
        !lines[i].trim().startsWith("<!--") &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      html.push(`<p>${parseInline(paraLines.join(" "))}</p>`);
    }

    return { html: html.join("\n"), headings };
  }

  return { parse, escapeHtml, slugify, renderCodeBlock };
})();