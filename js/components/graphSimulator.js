/* =========================================================
   Интерактивный SVG-симулятор графа коммитов
   Показывает движение HEAD, веток и состояние 3 зон Git
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.GraphSimulator = (function () {
  const PRESETS = {
    reset: {
      title: "Симулятор: git reset vs git revert",
      steps: [
        {
          label: "Исходное состояние",
          commits: [
            { id: "C1", x: 90, y: 105, msg: "init" },
            { id: "C2", x: 220, y: 105, msg: "auth" },
            { id: "C3", x: 350, y: 105, msg: "buggy", highlight: "warning" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"]],
          branches: [{ name: "main", target: "C3", color: "#38bdf8", head: true }],
          zones: {
            history: { text: "C1 → C2 → C3", state: "safe" },
            staging: { text: "Чисто (совпадает с C3)", state: "safe" },
            workdir: { text: "Файлы из коммита C3", state: "safe" }
          },
          explain: "Сейчас указатель HEAD и ветка main стоят на ошибочном коммите C3. Нажмите на кнопки команд выше, чтобы увидеть разницу."
        },
        {
          label: "git reset --soft HEAD~1",
          commits: [
            { id: "C1", x: 90, y: 105, msg: "init" },
            { id: "C2", x: 220, y: 105, msg: "auth", highlight: "safe" },
            { id: "C3", x: 350, y: 105, msg: "buggy", ghost: true }
          ],
          edges: [["C1", "C2"], ["C2", "C3", true]],
          branches: [{ name: "main", target: "C2", color: "#38bdf8", head: true }],
          zones: {
            history: { text: "C1 → C2 (C3 скрыт)", state: "changed" },
            staging: { text: "Изменения C3 готовы к коммиту!", state: "safe" },
            workdir: { text: "Все файлы сохранены", state: "safe" }
          },
          explain: "Мягкий откат: HEAD переехал на C2, но все изменения из C3 остались в Staging Area (будто вы уже сделали git add). Идеально для пересборки коммита."
        },
        {
          label: "git reset --mixed HEAD~1",
          commits: [
            { id: "C1", x: 90, y: 105, msg: "init" },
            { id: "C2", x: 220, y: 105, msg: "auth", highlight: "safe" },
            { id: "C3", x: 350, y: 105, msg: "buggy", ghost: true }
          ],
          edges: [["C1", "C2"], ["C2", "C3", true]],
          branches: [{ name: "main", target: "C2", color: "#38bdf8", head: true }],
          zones: {
            history: { text: "C1 → C2 (C3 скрыт)", state: "changed" },
            staging: { text: "Очищен (нужен git add)", state: "changed" },
            workdir: { text: "Изменения C3 лежат в файлах", state: "safe" }
          },
          explain: "Режим по умолчанию: HEAD на C2, индекс очищен, но ваш код в файлах на диске остался нетронутым."
        },
        {
          label: "git reset --hard HEAD~1",
          commits: [
            { id: "C1", x: 90, y: 105, msg: "init" },
            { id: "C2", x: 220, y: 105, msg: "auth", highlight: "danger" },
            { id: "C3", x: 350, y: 105, msg: "buggy", ghost: true }
          ],
          edges: [["C1", "C2"], ["C2", "C3", true]],
          branches: [{ name: "main", target: "C2", color: "#38bdf8", head: true }],
          zones: {
            history: { text: "C1 → C2 (C3 отвязан)", state: "lost" },
            staging: { text: "Сброшен к C2", state: "lost" },
            workdir: { text: "Правки C3 СТЕРТЫ с диска!", state: "lost" }
          },
          explain: "Жесткий откат: все три зоны принудительно возвращены к состоянию C2. Незакоммиченные правки теряются навсегда (а C3 еще можно достать из reflog)."
        },
        {
          label: "git revert HEAD",
          commits: [
            { id: "C1", x: 90, y: 105, msg: "init" },
            { id: "C2", x: 210, y: 105, msg: "auth" },
            { id: "C3", x: 330, y: 105, msg: "buggy" },
            { id: "C4", x: 460, y: 105, msg: "revert C3", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"], ["C3", "C4"]],
          branches: [{ name: "main", target: "C4", color: "#22c55e", head: true }],
          zones: {
            history: { text: "C1 → C2 → C3 → C4 (линейно)", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Код равен состоянию C2", state: "safe" }
          },
          explain: "Безопасная отмена для общих веток: история не переписывается. Поверх C3 добавляется зеркальный коммит C4, отменяющий баг."
        }
      ]
    },

    "wrong-branch": {
      title: "Пошаговый перенос коммитов из main в feature",
      steps: [
        {
          label: "1. Ошибка (в main)",
          commits: [
            { id: "C1", x: 90, y: 110, msg: "init" },
            { id: "C2", x: 215, y: 110, msg: "release" },
            { id: "C3", x: 340, y: 110, msg: "feat 1", highlight: "warning" },
            { id: "C4", x: 465, y: 110, msg: "feat 2", highlight: "warning" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"], ["C3", "C4"]],
          branches: [{ name: "main", target: "C4", color: "#ef4444", head: true }],
          zones: {
            history: { text: "Лишние C3, C4 попали в main", state: "changed" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Актуальные файлы", state: "safe" }
          },
          explain: "Два фича-коммита (C3 и C4) случайно попали прямо в main."
        },
        {
          label: "2. git branch feature/auth",
          commits: [
            { id: "C1", x: 90, y: 110, msg: "init" },
            { id: "C2", x: 215, y: 110, msg: "release" },
            { id: "C3", x: 340, y: 110, msg: "feat 1" },
            { id: "C4", x: 465, y: 110, msg: "feat 2", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"], ["C3", "C4"]],
          branches: [
            { name: "main", target: "C4", color: "#ef4444", head: true, offsetY: -52 },
            { name: "feature/auth", target: "C4", color: "#22c55e", offsetY: 36 }
          ],
          zones: {
            history: { text: "Новый указатель на C4 создан", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Мы всё еще в main", state: "safe" }
          },
          explain: "Ветка feature/auth теперь надежно указывает на C4. Коммиты под защитой."
        },
        {
          label: "3. git reset --hard HEAD~2",
          commits: [
            { id: "C1", x: 90, y: 110, msg: "init" },
            { id: "C2", x: 215, y: 110, msg: "release", highlight: "safe" },
            { id: "C3", x: 340, y: 110, msg: "feat 1" },
            { id: "C4", x: 465, y: 110, msg: "feat 2" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"], ["C3", "C4"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8", head: true },
            { name: "feature/auth", target: "C4", color: "#22c55e" }
          ],
          zones: {
            history: { text: "main чист на C2!", state: "safe" },
            staging: { text: "Состояние C2", state: "safe" },
            workdir: { text: "Состояние C2", state: "safe" }
          },
          explain: "Откатили указатель main назад на 2 коммита. Ветка feature/auth не пострадала."
        },
        {
          label: "4. git switch feature/auth",
          commits: [
            { id: "C1", x: 90, y: 110, msg: "init" },
            { id: "C2", x: 215, y: 110, msg: "release" },
            { id: "C3", x: 340, y: 110, msg: "feat 1" },
            { id: "C4", x: 465, y: 110, msg: "feat 2", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"], ["C3", "C4"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8" },
            { name: "feature/auth", target: "C4", color: "#22c55e", head: true }
          ],
          zones: {
            history: { text: "Идеальная структура веток", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Все ваши правки на месте", state: "safe" }
          },
          explain: "Готово! HEAD переключился на feature/auth, а main остался чистым."
        }
      ]
    },

    reflog: {
      title: "Симулятор спасения удаленной ветки через Reflog",
      steps: [
        {
          label: "1. До удаления",
          commits: [
            { id: "C1", x: 90, y: 120, msg: "init" },
            { id: "C2", x: 210, y: 120, msg: "main" },
            { id: "a1b2c3d", x: 350, y: 60, msg: "payment", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C1", "a1b2c3d"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8", head: true },
            { name: "feature/pay", target: "a1b2c3d", color: "#a855f7" }
          ],
          zones: {
            history: { text: "Ветка feature/pay активна", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Текущая ветка main", state: "safe" }
          },
          explain: "В репозитории есть важная неслитая ветка feature/pay на коммите a1b2c3d."
        },
        {
          label: "2. git branch -D (Удалили!)",
          commits: [
            { id: "C1", x: 90, y: 120, msg: "init" },
            { id: "C2", x: 210, y: 120, msg: "main" },
            { id: "a1b2c3d", x: 350, y: 60, msg: "висячий!", ghost: true }
          ],
          edges: [["C1", "C2"], ["C1", "a1b2c3d", true]],
          branches: [{ name: "main", target: "C2", color: "#38bdf8", head: true }],
          zones: {
            history: { text: "Ветки нет в git log!", state: "lost" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Объект a1b2c3d жив в .git/objects", state: "changed" }
          },
          explain: "Указатель удален, коммит стал «висячим» (dangling), но Git хранит его минимум 30 дней."
        },
        {
          label: "3. git switch -c feature/pay a1b2c3d",
          commits: [
            { id: "C1", x: 90, y: 120, msg: "init" },
            { id: "C2", x: 210, y: 120, msg: "main" },
            { id: "a1b2c3d", x: 350, y: 60, msg: "спасен!", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C1", "a1b2c3d"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8" },
            { name: "feature/pay", target: "a1b2c3d", color: "#22c55e", head: true }
          ],
          zones: {
            history: { text: "Ветка полностью восстановлена", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Все файлы оплаты вернулись", state: "safe" }
          },
          explain: "Нашли хэш a1b2c3d в git reflog и повесили на него новую ветку. Потери данных = 0."
        }
      ]
    },

    "undo-push": {
      title: "Сравнение: revert vs force-with-lease",
      steps: [
        {
          label: "1. Ошибка уже на origin",
          commits: [
            { id: "C1", x: 100, y: 105, msg: "v1.0" },
            { id: "C2", x: 240, y: 105, msg: "bad push", highlight: "danger" }
          ],
          edges: [["C1", "C2"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8", head: true, offsetY: -50 },
            { name: "origin/main", target: "C2", color: "#f59e0b", offsetY: 36 }
          ],
          zones: {
            history: { text: "Локальная и удаленная на C2", state: "changed" },
            staging: { text: "Синхронизировано", state: "safe" },
            workdir: { text: "Содержит ошибку C2", state: "changed" }
          },
          explain: "Коммит C2 уже ушел на сервер (origin/main)."
        },
        {
          label: "2. Безопасно: git revert + push",
          commits: [
            { id: "C1", x: 100, y: 105, msg: "v1.0" },
            { id: "C2", x: 240, y: 105, msg: "bad push" },
            { id: "C3", x: 390, y: 105, msg: "revert C2", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C2", "C3"]],
          branches: [
            { name: "main", target: "C3", color: "#22c55e", head: true, offsetY: -50 },
            { name: "origin/main", target: "C3", color: "#f59e0b", offsetY: 36 }
          ],
          zones: {
            history: { text: "Ни у кого из коллег нет конфликтов", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Ошибка отменена", state: "safe" }
          },
          explain: "Идеально для командной ветки: история идет вперед, C3 отменяет правки C2."
        },
        {
          label: "3. Личная ветка: reset + --force-with-lease",
          commits: [
            { id: "C1", x: 100, y: 105, msg: "v1.0", highlight: "safe" },
            { id: "C2", x: 240, y: 105, msg: "удален", ghost: true }
          ],
          edges: [["C1", "C2", true]],
          branches: [
            { name: "feature", target: "C1", color: "#38bdf8", head: true, offsetY: -50 },
            { name: "origin/feature", target: "C1", color: "#f59e0b", offsetY: 36 }
          ],
          zones: {
            history: { text: "История переписана чисто", state: "changed" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Состояние C1", state: "safe" }
          },
          explain: "Подходит только для вашей личной ветки. Сервер принимает откат, если никто другой не пушил туда."
        }
      ]
    },

    rebase: {
      title: "Визуализация: Merge vs Rebase",
      steps: [
        {
          label: "1. Расхождение веток",
          commits: [
            { id: "C1", x: 80, y: 115, msg: "base" },
            { id: "C2", x: 200, y: 115, msg: "main fix" },
            { id: "F1", x: 200, y: 55, msg: "feat 1", highlight: "safe" },
            { id: "F2", x: 320, y: 55, msg: "feat 2", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C1", "F1"], ["F1", "F2"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8", offsetY: 36 },
            { name: "feature", target: "F2", color: "#a855f7", head: true, offsetY: -44 }
          ],
          zones: {
            history: { text: "Ветки разошлись после C1", state: "changed" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Ветка feature", state: "safe" }
          },
          explain: "Пока вы писали F1 и F2, в main появился коммит C2."
        },
        {
          label: "2. git merge main",
          commits: [
            { id: "C1", x: 80, y: 115, msg: "base" },
            { id: "C2", x: 200, y: 115, msg: "main fix" },
            { id: "F1", x: 200, y: 55, msg: "feat 1" },
            { id: "F2", x: 320, y: 55, msg: "feat 2" },
            { id: "M", x: 440, y: 85, msg: "merge", highlight: "warning" }
          ],
          edges: [["C1", "C2"], ["C1", "F1"], ["F1", "F2"], ["F2", "M"], ["C2", "M"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8", offsetY: 36 },
            { name: "feature", target: "M", color: "#a855f7", head: true, offsetY: -46 }
          ],
          zones: {
            history: { text: "Создан ромб с merge-коммитом M", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "Объединенный код", state: "safe" }
          },
          explain: "Merge сохраняет точную хронологию и не меняет хэши, но создает дополнительный merge-коммит."
        },
        {
          label: "3. git rebase main",
          commits: [
            { id: "C1", x: 80, y: 105, msg: "base" },
            { id: "C2", x: 195, y: 105, msg: "main fix" },
            { id: "F1'", x: 315, y: 105, msg: "feat 1", highlight: "safe" },
            { id: "F2'", x: 435, y: 105, msg: "feat 2", highlight: "safe" }
          ],
          edges: [["C1", "C2"], ["C2", "F1'"], ["F1'", "F2'"]],
          branches: [
            { name: "main", target: "C2", color: "#38bdf8", offsetY: 36 },
            { name: "feature", target: "F2'", color: "#22c55e", head: true, offsetY: -48 }
          ],
          zones: {
            history: { text: "Идеально прямая линия!", state: "safe" },
            staging: { text: "Чисто", state: "safe" },
            workdir: { text: "F1' и F2' переиграны поверх C2", state: "safe" }
          },
          explain: "Rebase переносит ваши коммиты поверх свежего main (с новыми хэшами F1', F2'). История становится линейной."
        }
      ]
    }
  };

  function buildSvg(step) {
    const map = {};
    step.commits.forEach((c) => { map[c.id] = c; });

    const edgesSvg = step.edges.map(([fromId, toId, dashed]) => {
      const a = map[fromId];
      const b = map[toId];
      if (!a || !b) return "";
      return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${dashed ? "#64748b" : "#475569"}" stroke-width="3" ${dashed ? 'stroke-dasharray="6 5"' : ""} />`;
    }).join("");

    const nodesSvg = step.commits.map((c) => {
      let stroke = "#38bdf8";
      let fill = "#1e293b";
      if (c.highlight === "safe") stroke = "#22c55e";
      if (c.highlight === "warning") stroke = "#f59e0b";
      if (c.highlight === "danger") stroke = "#ef4444";
      if (c.ghost) {
        stroke = "#64748b";
        fill = "rgba(30,41,59,0.35)";
      }
      const r = c.id.length > 3 ? 23 : 19;
      return `
        <g opacity="${c.ghost ? 0.55 : 1}">
          <circle cx="${c.x}" cy="${c.y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="3" ${c.ghost ? 'stroke-dasharray="4 3"' : ""} />
          <text x="${c.x}" y="${c.y + 4}" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="${c.id.length > 3 ? 10 : 12}" font-weight="700">${c.id}</text>
          <text x="${c.x}" y="${c.y + r + 15}" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="11">${c.msg}</text>
        </g>
      `;
    }).join("");

    const branchesSvg = step.branches.map((b) => {
      const node = map[b.target];
      if (!node) return "";
      const dy = b.offsetY !== undefined ? b.offsetY : -48;
      const pillY = node.y + dy;
      const label = b.head ? `HEAD → ${b.name}` : b.name;
      const width = Math.max(66, label.length * 7.6 + 18);
      const pillX = node.x - width / 2;
      const lineY1 = dy < 0 ? pillY + 22 : pillY;
      const lineY2 = dy < 0 ? node.y - 22 : node.y + 22;

      return `
        <g>
          <line x1="${node.x}" y1="${lineY1}" x2="${node.x}" y2="${lineY2}" stroke="${b.color}" stroke-width="2" />
          <rect x="${pillX}" y="${pillY}" width="${width}" height="22" rx="6" fill="${b.color}" />
          <text x="${node.x}" y="${pillY + 15}" text-anchor="middle" fill="#0b0f17" font-family="monospace" font-size="11" font-weight="700">${label}</text>
        </g>
      `;
    }).join("");

    return `
      <svg class="sim-svg" viewBox="0 0 580 190" role="img" aria-label="Интерактивный граф коммитов Git">
        ${edgesSvg}
        ${nodesSvg}
        ${branchesSvg}
      </svg>
    `;
  }

  function render(container, presetId) {
    const preset = PRESETS[presetId] || PRESETS.reset;
    let activeIdx = 0;

    function paint() {
      const step = preset.steps[activeIdx];
      const buttons = preset.steps
        .map((st, idx) => `<button type="button" class="sim-btn ${idx === activeIdx ? "active" : ""}" data-step="${idx}">${st.label}</button>`)
        .join("");

      container.innerHTML = `
        <div class="widget-card">
          <div class="widget-header">
            <div class="widget-title">${preset.title}</div>
            <span class="widget-tag">SVG Симулятор</span>
          </div>
          <div class="sim-controls">${buttons}</div>
          <div class="sim-stage">${buildSvg(step)}</div>
          <div class="sim-status-grid">
            <div class="sim-zone zone-${step.zones.history.state}">
              <div class="sim-zone-label">История коммитов</div>
              <div>${step.zones.history.text}</div>
            </div>
            <div class="sim-zone zone-${step.zones.staging.state}">
              <div class="sim-zone-label">Staging Area (Index)</div>
              <div>${step.zones.staging.text}</div>
            </div>
            <div class="sim-zone zone-${step.zones.workdir.state}">
              <div class="sim-zone-label">Рабочая директория</div>
              <div>${step.zones.workdir.text}</div>
            </div>
          </div>
          <div class="sim-explanation">${step.explain}</div>
        </div>
      `;

      container.querySelectorAll(".sim-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeIdx = Number(btn.dataset.step);
          paint();
        });
      });
    }

    paint();
  }

  return { render };
})();