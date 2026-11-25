/* =========================================================
   Живая песочница Git: мини-движок команд + реалтайм SVG DAG
   Позволяет реально тренировать reset, branch -D, reflog, merge
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.TerminalSandbox = (function () {
  function createInitialState() {
    return {
      seq: 3,
      commits: {
        c1a2b3: { id: "c1a2b3", parents: [], msg: "init project", lane: 0 },
        d4e5f6: { id: "d4e5f6", parents: ["c1a2b3"], msg: "add layout", lane: 0 }
      },
      order: ["c1a2b3", "d4e5f6"],
      branches: { main: "d4e5f6" },
      head: { type: "branch", ref: "main" },
      reflog: [
        { hash: "d4e5f6", action: "commit: add layout" },
        { hash: "c1a2b3", action: "commit (initial): init project" }
      ],
      logs: [
        { type: "info", text: "Добро пожаловать в Git Sandbox! Введите 'help' или нажмите сценарий выше." }
      ]
    };
  }

  function genHash(seq) {
    return (seq * 2654435761 % 0xffffff).toString(16).padStart(6, "a").slice(0, 6);
  }

  function getHeadHash(st) {
    return st.head.type === "branch" ? st.branches[st.head.ref] : st.head.ref;
  }

  function getReachableSet(st) {
    const visited = new Set();
    const stack = Object.values(st.branches);
    const h = getHeadHash(st);
    if (h) stack.push(h);

    while (stack.length) {
      const id = stack.pop();
      if (!id || visited.has(id) || !st.commits[id]) continue;
      visited.add(id);
      st.commits[id].parents.forEach((p) => stack.push(p));
    }
    return visited;
  }

  function renderGraphSvg(st) {
    const reachable = getReachableSet(st);
    const headHash = getHeadHash(st);
    const coords = {};
    const stepX = 112;

    st.order.forEach((id, idx) => {
      const c = st.commits[id];
      coords[id] = {
        x: 64 + idx * stepX,
        y: 115 - (c.lane % 3) * 44
      };
    });

    const width = Math.max(580, 120 + st.order.length * stepX);
    const edges = [];

    st.order.forEach((id) => {
      const c = st.commits[id];
      const to = coords[id];
      const isGhost = !reachable.has(id);
      c.parents.forEach((pid) => {
        const from = coords[pid];
        if (!from) return;
        edges.push(
          `<path d="M ${from.x} ${from.y} C ${(from.x + to.x) / 2} ${from.y}, ${(from.x + to.x) / 2} ${to.y}, ${to.x} ${to.y}" fill="none" stroke="${isGhost ? "#475569" : "#64748b"}" stroke-width="2.5" ${isGhost ? 'stroke-dasharray="5 4"' : ""} />`
        );
      });
    });

    const nodes = st.order.map((id) => {
      const c = st.commits[id];
      const { x, y } = coords[id];
      const isGhost = !reachable.has(id);
      const isHead = id === headHash;
      const stroke = isGhost ? "#64748b" : isHead ? "#22c55e" : "#38bdf8";

      return `
        <g opacity="${isGhost ? 0.45 : 1}">
          <circle cx="${x}" cy="${y}" r="20" fill="#111827" stroke="${stroke}" stroke-width="${isHead ? 3.5 : 2.5}" ${isGhost ? 'stroke-dasharray="4 3"' : ""} />
          <text x="${x}" y="${y + 4}" text-anchor="middle" fill="#f8fafc" font-family="monospace" font-size="10.5" font-weight="700">${id}</text>
          <text x="${x}" y="${y + 34}" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="10.5">${c.msg.slice(0, 14)}</text>
        </g>
      `;
    }).join("");

    // Бейджи веток
    const grouped = {};
    Object.entries(st.branches).forEach(([name, hash]) => {
      if (!grouped[hash]) grouped[hash] = [];
      const isCurrent = st.head.type === "branch" && st.head.ref === name;
      grouped[hash].push({ label: isCurrent ? `HEAD → ${name}` : name, color: isCurrent ? "#22c55e" : "#38bdf8" });
    });
    if (st.head.type === "detached") {
      if (!grouped[headHash]) grouped[headHash] = [];
      grouped[headHash].push({ label: "HEAD (detached)", color: "#f59e0b" });
    }

    const badges = Object.entries(grouped).map(([hash, list]) => {
      const pos = coords[hash];
      if (!pos) return "";
      return list.map((b, idx) => {
        const w = Math.max(58, b.label.length * 7.2 + 16);
        const bx = pos.x - w / 2;
        const by = pos.y - 48 - idx * 24;
        return `
          <g>
            <rect x="${bx}" y="${by}" width="${w}" height="20" rx="5" fill="${b.color}" />
            <text x="${pos.x}" y="${by + 13.5}" text-anchor="middle" fill="#0b0f17" font-family="monospace" font-size="10.5" font-weight="700">${b.label}</text>
          </g>
        `;
      }).join("");
    }).join("");

    return `<svg style="width:${width}px; min-width:100%; height:195px; display:block;" viewBox="0 0 ${width} 195">${edges.join("")}${nodes}${badges}</svg>`;
  }

  function executeCommand(st, raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    st.logs.push({ type: "cmd", text: `$ ${cmd}` });

    if (cmd === "clear") {
      st.logs = [];
      return;
    }

    if (cmd === "reset-lab") {
      Object.assign(st, createInitialState());
      st.logs.push({ type: "ok", text: "Лаборатория сброшена к исходному состоянию." });
      return;
    }

    if (cmd === "help") {
      st.logs.push({
        type: "info",
        text: [
          "Доступные команды:",
          '  git commit -m "сообщение"   — создать коммит',
          "  git branch <имя>            — создать ветку",
          "  git branch -D <имя>         — удалить ветку",
          "  git checkout <ветка|хэш>    — переключиться (или checkout -b <имя>)",
          "  git reset --hard HEAD~1     — откатить текущую ветку (или на <хэш>)",
          "  git merge <ветка>           — слить ветку в текущую",
          "  git reflog                  — показать журнал HEAD для спасения коммитов",
          "  git status / git log        — статус и история",
          "  clear / reset-lab           — очистить консоль / сбросить стенд"
        ].join("\n")
      });
      return;
    }

    if (cmd === "git status") {
      const h = getHeadHash(st);
      const loc = st.head.type === "branch" ? `На ветке ${st.head.ref}` : `Состояние detached HEAD на ${h}`;
      st.logs.push({ type: "ok", text: `${loc} (коммит ${h}). Рабочая директория чиста.` });
      return;
    }

    if (cmd === "git reflog") {
      const out = st.reflog.slice(0, 10).map((r, i) => `${r.hash} HEAD@{${i}}: ${r.action}`).join("\n");
      st.logs.push({ type: "info", text: out });
      return;
    }

    if (cmd.startsWith("git log")) {
      const lines = [];
      let cur = getHeadHash(st);
      const seen = new Set();
      while (cur && st.commits[cur] && !seen.has(cur)) {
        seen.add(cur);
        const c = st.commits[cur];
        lines.push(`${c.id} ${c.msg}`);
        cur = c.parents[0];
      }
      st.logs.push({ type: "info", text: lines.join("\n") });
      return;
    }

    // git commit -m "..."
    const commitMatch = cmd.match(/^git commit(?:\s+-m\s+["'](.+)["'])?$/);
    if (commitMatch) {
      const msg = commitMatch[1] || `work #${st.seq}`;
      const parent = getHeadHash(st);
      const id = genHash(st.seq++);
      const lane = st.head.type === "branch" && st.head.ref !== "main"
        ? (Object.keys(st.branches).indexOf(st.head.ref) % 2) + 1
        : 0;
      st.commits[id] = { id, parents: [parent], msg, lane };
      st.order.push(id);

      if (st.head.type === "branch") {
        st.branches[st.head.ref] = id;
      } else {
        st.head.ref = id;
      }
      st.reflog.unshift({ hash: id, action: `commit: ${msg}` });
      st.logs.push({ type: "ok", text: `[${st.head.type === "branch" ? st.head.ref : "detached"} ${id}] ${msg}` });
      return;
    }

    // git branch -D <name>
    const delBranch = cmd.match(/^git branch\s+-[dD]\s+(\S+)$/);
    if (delBranch) {
      const name = delBranch[1];
      if (!st.branches[name]) {
        st.logs.push({ type: "err", text: `error: ветка '${name}' не найдена.` });
        return;
      }
      if (st.head.type === "branch" && st.head.ref === name) {
        st.logs.push({ type: "err", text: `error: нельзя удалить текущую активную ветку '${name}'. Сначала переключитесь на main.` });
        return;
      }
      const oldHash = st.branches[name];
      delete st.branches[name];
      st.logs.push({ type: "ok", text: `Удалена ветка ${name} (была на ${oldHash}). Подсказка: её всё еще можно спасти через git reflog!` });
      return;
    }

    // git branch <name>
    const createBranch = cmd.match(/^git branch(?:\s+(\S+))?$/);
    if (createBranch) {
      const name = createBranch[1];
      if (!name) {
        const list = Object.keys(st.branches).map((b) => (st.head.type === "branch" && st.head.ref === b ? `* ${b}` : `  ${b}`)).join("\n");
        st.logs.push({ type: "info", text: list });
        return;
      }
      if (st.branches[name]) {
        st.logs.push({ type: "err", text: `fatal: ветка '${name}' уже существует.` });
        return;
      }
      st.branches[name] = getHeadHash(st);
      st.logs.push({ type: "ok", text: `Создана ветка '${name}' на коммите ${st.branches[name]}.` });
      return;
    }

    // git checkout -b <name> [target] / git switch -c <name> [target]
    const coCreate = cmd.match(/^git (?:checkout -b|switch -c)\s+(\S+)(?:\s+(\S+))?$/);
    if (coCreate) {
      const name = coCreate[1];
      const target = coCreate[2];
      let hash = getHeadHash(st);
      if (target) {
        if (st.commits[target]) hash = target;
        else if (st.branches[target]) hash = st.branches[target];
        else {
          st.logs.push({ type: "err", text: `fatal: цель '${target}' не найдена.` });
          return;
        }
      }
      st.branches[name] = hash;
      st.head = { type: "branch", ref: name };
      st.reflog.unshift({ hash, action: `checkout: moving to ${name}` });
      st.logs.push({ type: "ok", text: `Переключено на новую ветку '${name}' (${hash}).` });
      return;
    }

    // git checkout / switch <target>
    const co = cmd.match(/^git (?:checkout|switch)\s+(\S+)$/);
    if (co) {
      const target = co[1];
      if (st.branches[target]) {
        st.head = { type: "branch", ref: target };
        st.reflog.unshift({ hash: st.branches[target], action: `checkout: moving to ${target}` });
        st.logs.push({ type: "ok", text: `Переключено на ветку '${target}'.` });
        return;
      }
      if (st.commits[target]) {
        st.head = { type: "detached", ref: target };
        st.reflog.unshift({ hash: target, action: `checkout: detached at ${target}` });
        st.logs.push({ type: "ok", text: `Внимание: вы в состоянии detached HEAD на коммите ${target}.` });
        return;
      }
      st.logs.push({ type: "err", text: `error: ветка или коммит '${target}' не найдены.` });
      return;
    }

    // git reset --hard/--soft <target>
    const resetMatch = cmd.match(/^git reset(?:\s+--(soft|mixed|hard))?\s+(\S+)$/);
    if (resetMatch) {
      const target = resetMatch[2];
      let dest = null;
      if (target === "HEAD~1") {
        const cur = st.commits[getHeadHash(st)];
        dest = cur && cur.parents[0];
      } else if (st.commits[target]) {
        dest = target;
      } else if (st.branches[target]) {
        dest = st.branches[target];
      }
      if (!dest) {
        st.logs.push({ type: "err", text: `fatal: невозможно откатиться на '${target}'.` });
        return;
      }
      if (st.head.type === "branch") st.branches[st.head.ref] = dest;
      else st.head.ref = dest;
      st.reflog.unshift({ hash: dest, action: `reset: moving to ${target}` });
      st.logs.push({ type: "ok", text: `HEAD теперь на ${dest} (${st.commits[dest].msg}).` });
      return;
    }

    // git merge <branch>
    const mergeMatch = cmd.match(/^git merge\s+(\S+)$/);
    if (mergeMatch) {
      const other = mergeMatch[1];
      if (!st.branches[other]) {
        st.logs.push({ type: "err", text: `merge: '${other}' — ветка не найдена.` });
        return;
      }
      const curHash = getHeadHash(st);
      const otherHash = st.branches[other];
      if (curHash === otherHash) {
        st.logs.push({ type: "info", text: "Already up to date." });
        return;
      }
      const id = genHash(st.seq++);
      st.commits[id] = { id, parents: [curHash, otherHash], msg: `merge ${other}`, lane: 0 };
      st.order.push(id);
      if (st.head.type === "branch") st.branches[st.head.ref] = id;
      else st.head.ref = id;
      st.reflog.unshift({ hash: id, action: `merge ${other}: Merge made` });
      st.logs.push({ type: "ok", text: `Создан merge-коммит ${id} (${other} → ${st.head.ref}).` });
      return;
    }

    st.logs.push({ type: "err", text: `Команда не распознана: "${cmd}". Введите 'help' для списка команд.` });
  }

  function render(container) {
    const state = createInitialState();

    container.innerHTML = `
      <div class="widget-card">
        <div class="widget-header">
          <div class="widget-title">Интерактивный Git-терминал + Живой граф</div>
          <span class="widget-tag">Live Sandbox</span>
        </div>
        <div class="sandbox-presets">
          <button type="button" class="sim-btn" data-macro="branch-demo">Сценарий: создать фича-ветку</button>
          <button type="button" class="sim-btn" data-macro="disaster">Симулировать катастрофу (удалить ветку)</button>
          <button type="button" class="sim-btn" data-macro="reflog">Проверить git reflog</button>
          <button type="button" class="sim-btn" data-macro="reset">Сбросить стенд</button>
        </div>
        <div class="sim-stage" data-graph></div>
        <div class="terminal-box">
          <div class="terminal-output" data-out></div>
          <form class="terminal-input-row" data-form>
            <span class="terminal-prompt" data-prompt></span>
            <input class="terminal-input" type="text" placeholder="Например: git commit -m "fix bug"" autocomplete="off" spellcheck="false" />
          </form>
        </div>
      </div>
    `;

    const graphEl = container.querySelector("[data-graph]");
    const outEl = container.querySelector("[data-out]");
    const promptEl = container.querySelector("[data-prompt]");
    const formEl = container.querySelector("[data-form]");
    const inputEl = formEl.querySelector("input");

    function paint() {
      graphEl.innerHTML = renderGraphSvg(state);
      const branchLabel = state.head.type === "branch" ? state.head.ref : `detached:${state.head.ref}`;
      promptEl.textContent = `repo (${branchLabel}) $`;
      outEl.innerHTML = state.logs
        .map((l) => `<div class="term-line-${l.type}">${window.GitRescueApp.Markdown.escapeHtml(l.text)}</div>`)
        .join("");
      outEl.scrollTop = outEl.scrollHeight;
    }

    formEl.addEventListener("submit", (e) => {
      e.preventDefault();
      executeCommand(state, inputEl.value);
      inputEl.value = "";
      paint();
    });

    container.querySelectorAll("[data-macro]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = btn.dataset.macro;
        if (m === "branch-demo") {
          executeCommand(state, "git checkout -b feature/ui");
          executeCommand(state, 'git commit -m "new button"');
        } else if (m === "disaster") {
          if (!state.branches["feature/secret"]) {
            executeCommand(state, "git checkout -b feature/secret");
            executeCommand(state, 'git commit -m "important code"');
          }
          executeCommand(state, "git checkout main");
          executeCommand(state, "git branch -D feature/secret");
          state.logs.push({ type: "info", text: "СОВЕТ: введите 'git reflog', найдите хэш 'important code' и выполните 'git checkout -b rescued <хэш>'!" });
        } else if (m === "reflog") {
          executeCommand(state, "git reflog");
        } else if (m === "reset") {
          executeCommand(state, "reset-lab");
        }
        paint();
        inputEl.focus();
      });
    });

    paint();
  }

  return { render };
})();