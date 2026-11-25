/* =========================================================
   База знаний (Markdown-статьи, дерево меню, конструкторы и мастер спасения)
   Хранение в JS-модуле гарантирует работу без CORS даже при открытии file://
   ========================================================= */
window.GitRescueApp = window.GitRescueApp || {};

window.GitRescueApp.NAV_TREE = [
  {
    group: "Старт и инструменты",
    items: [
      { id: "home", title: "Обзор портала" },
      { id: "rescue-wizard", title: "Мастер спасения (Wizard)" },
      { id: "sandbox", title: "Песочница-терминал" }
    ]
  },
  {
    group: "Спасение коммитов",
    items: [
      { id: "wrong-branch", title: "Закоммитил не в ту ветку" },
      { id: "reset-vs-revert", title: "Reset vs Revert (Симулятор)" },
      { id: "lost-branch", title: "Удалил ветку или reset --hard" },
      { id: "undo-push", title: "Отменить последний git push" }
    ]
  },
  {
    group: "Работа с историей",
    items: [
      { id: "rebase-squash", title: "Rebase и склейка коммитов" },
      { id: "git-bisect", title: "Поиск бага через git bisect" }
    ]
  },
  {
    group: "Настройка и защита",
    items: [
      { id: "git-config", title: "Боевой .gitconfig и алиасы" }
    ]
  }
];

window.GitRescueApp.DOCS_DATA = {
  home: {
    id: "home",
    category: "Старт",
    title: "Git Rescue & Docs Hub",
    subtitle: "Интерактивная база знаний и спасатель репозиториев: от экстренного восстановления коммитов до визуализации графа веток.",
    danger: "safe",
    readTime: "2 мин",
    tags: ["spa", "git", "rescue", "guide"],
    content: `
Добро пожаловать в **Git Rescue & Docs Hub** — быстрый одностраничный справочник, созданный для реальных рабочих ситуаций, когда репозиторий сломан за 5 минут до дедлайна.

<!-- WIDGET:HERO_CARDS -->

## Как устроен этот портал

Вместо сухого пересказа документации каждый сценарий спасения включает:
- **Интерактивный SVG-граф** — наглядно показывает движение указателя \`HEAD\`, веток и судьбу файлов в рабочей директории.
- **Конструктор команд** — подставьте имя своей ветки или количество коммитов и получите готовую команду без опечаток.
- **Оценку риска** — каждая операция помечена уровнем безопасности (\`Безопасно\`, \`Переписывает историю\`, \`Опасно\`).

## Быстрые горячие клавиши

| Комбинация | Действие |
| --- | --- |
| \`Ctrl + K\` (или \`Cmd + K\`) | Мгновенный поиск по всем статьям и командам |
| \`Alt + T\` | Переключение темной и светлой темы |
| \`Esc\` | Закрыть окно поиска или мобильное меню |

> [!TIP]
> **Главное правило Git:** пока вы не запустили сборщик мусора (\`git gc\`), почти любой коммит можно спасти в течение 30 дней с помощью \`git reflog\`. Не паникуйте и не удаляйте папку \`.git\`.
`
  },

  "rescue-wizard": {
    id: "rescue-wizard",
    category: "Интерактивный инструмент",
    title: "Мастер спасения репозитория",
    subtitle: "Ответьте на 2–3 вопроса о вашей аварии в Git и получите точную безопасную последовательность команд.",
    danger: "safe",
    readTime: "1 мин",
    tags: ["wizard", "help", "sos", "авария", "спасение"],
    content: `
Не нужно вспоминать разницу между \`--soft\`, \`--mixed\` и \`revert\` в стрессовой ситуации. Выберите симптом ниже — мастер подберет оптимальный путь восстановления.

<!-- WIDGET:RESCUE_WIZARD -->

## Золотой чек-лист перед запуском команд спасения

1. Проверьте текущее состояние через \`git status\`.
2. Если сомневаетесь — создайте страховочную ветку на текущем коммите:

\`\`\`bash
git branch backup-before-rescue
\`\`\`

3. Если что-то пойдет не так, вы всегда сможете вернуться к \`backup-before-rescue\`.
`
  },

  sandbox: {
    id: "sandbox",
    category: "Практика",
    title: "Интерактивная песочница Git",
    subtitle: "Полноценный мини-симулятор Git-терминала прямо в браузере с живой перерисовкой графа коммитов (DAG).",
    danger: "safe",
    readTime: "Без ограничений",
    tags: ["sandbox", "terminal", "practice", "svg", "graph", "reflog"],
    content: `
Отрабатывайте опасные команды здесь, прежде чем запускать их на боевом репозитории. Вводите команды в терминале ниже или используйте готовые сценарии тренировок.

<!-- WIDGET:TERMINAL_SANDBOX -->

## Поддерживаемые команды песочницы

- \`git commit -m "текст"\` — создать новый коммит на текущей ветке
- \`git branch <имя>\` / \`git branch -D <имя>\` — создать или принудительно удалить ветку
- \`git checkout <ветка|хэш>\` или \`git checkout -b <имя>\` — переключиться или создать ветку
- \`git reset --hard HEAD~1\` / \`git reset --hard <хэш>\` — переместить ветку на другой коммит
- \`git merge <ветка>\` — слить указанную ветку в текущую
- \`git reflog\` — посмотреть журнал перемещений \`HEAD\` (для спасения «потерянных» коммитов!)
- \`help\`, \`clear\`, \`reset-lab\` — справка, очистка и сброс стенда
`
  },

  "wrong-branch": {
    id: "wrong-branch",
    category: "Спасение коммитов",
    title: "Случайно закоммитил в main",
    subtitle: "Как аккуратно перенести свежие коммиты из защищенной ветки main в новую фича-ветку без потери работы.",
    danger: "caution",
    readTime: "3 мин",
    tags: ["main", "master", "branch", "reset", "перенос коммитов"],
    content: `
Одна из самых частых ситуаций: вы сделали 1–3 коммита и только потом заметили, что всё это время находились в ветке \`main\`.

## Визуализация процесса переноса

Нажимайте шаги по порядку, чтобы увидеть, как указатель ветки переезжает на нужные коммиты:

<!-- WIDGET:GRAPH:wrong-branch -->

## Конструктор команд под вашу ситуацию

Укажите название текущей ветки, имя новой ветки и количество ошибочных коммитов:

<!-- WIDGET:BUILDER -->

## Почему это работает

В Git ветка — это просто легковесный указатель (ярлык) на хэш коммита.
1. Команда \`git branch <new-branch>\` создает новый ярлык на текущем коммите — ваши изменения теперь в полной безопасности.
2. Команда \`git reset --hard HEAD~N\` откатывает **только** указатель \`main\` назад. Сами коммиты остаются доступны через новую ветку.
3. Переключение на новую ветку возвращает вас к работе.

> [!WARNING]
> **Если вы уже успели сделать \`git push\` в общий \`main\`**, не делайте \`reset --hard\` + \`push --force\`. Отметьте чекбокс «Коммиты уже запушены» в конструкторе выше, чтобы получить безопасный вариант через \`git revert\`.
`,
    builder: {
      title: "Конструктор переноса коммитов",
      fields: [
        { id: "sourceBranch", label: "Ошибочная ветка", type: "text", default: "main" },
        { id: "targetBranch", label: "Новая ветка", type: "text", default: "feature/auth-fix" },
        { id: "count", label: "Сколько коммитов перенести", type: "number", default: "2" }
      ],
      checks: [
        { id: "alreadyPushed", label: "Я уже сделал git push в общую ветку", default: false },
        { id: "hasUncommitted", label: "Есть незакоммиченные изменения в файлах", default: false }
      ],
      generate: function (s) {
        const src = (s.sourceBranch || "main").trim();
        const dst = (s.targetBranch || "feature/fix").trim();
        const n = Math.max(1, parseInt(s.count, 10) || 1);
        const lines = [];
        let warning = "";

        if (s.hasUncommitted) {
          lines.push(`# 0. Прячем незакоммиченные правки в stash`);
          lines.push(`git stash push -u -m "temp-before-move"`);
        }

        if (s.alreadyPushed) {
          warning = "Так как коммиты уже на сервере, переписывать историю общей ветки опасно. Создаем новую ветку, а в общей делаем безопасный revert.";
          lines.push(`# 1. Сохраняем коммиты в новую ветку`);
          lines.push(`git branch ${dst}`);
          lines.push(`# 2. Безопасно отменяем ${n} коммит(а) в ${src} новым коммитом`);
          lines.push(`git revert --no-commit HEAD~${n}..HEAD`);
          lines.push(`git commit -m "Revert accidental commits moved to ${dst}"`);
          lines.push(`git push origin ${src}`);
          lines.push(`# 3. Переходим в новую ветку и продолжаем работу`);
          lines.push(`git switch ${dst}`);
        } else {
          lines.push(`# 1. Создаем новую ветку на текущем коммите`);
          lines.push(`git branch ${dst}`);
          lines.push(`# 2. Откатываем локальную ветку ${src} на ${n} коммит(а) назад`);
          lines.push(`git reset --hard HEAD~${n}`);
          lines.push(`# 3. Переключаемся на новую ветку с вашими коммитами`);
          lines.push(`git switch ${dst}`);
        }

        if (s.hasUncommitted) {
          lines.push(`# 4. Возвращаем спрятанные файлы`);
          lines.push(`git stash pop`);
        }

        return { commands: lines.join("\n"), warning };
      }
    }
  },

  "reset-vs-revert": {
    id: "reset-vs-revert",
    category: "Спасение коммитов",
    title: "Reset (--soft / --mixed / --hard) vs Revert",
    subtitle: "Интерактивное сравнение всех способов отмены коммитов: куда движется HEAD и что происходит с файлами.",
    danger: "caution",
    readTime: "4 мин",
    tags: ["reset", "soft", "mixed", "hard", "revert", "HEAD"],
    content: `
Путаница между режимами \`git reset\` и командой \`git revert\` — главная причина потери локальной работы.

## Интерактивный симулятор режимов

Переключайте команды и следите за тремя зонами Git под графом:

<!-- WIDGET:GRAPH:reset -->

## Сводная таблица различий

| Команда | История коммитов | Staging Area (Index) | Working Directory (Файлы) | Можно на shared-ветке? |
| --- | --- | --- | --- | --- |
| \`git reset --soft HEAD~1\` | Откатывается | Изменения **сохранены** | Изменения **сохранены** | Нет (локально) |
| \`git reset --mixed HEAD~1\` | Откатывается | Очищается | Изменения **сохранены** | Нет (локально) |
| \`git reset --hard HEAD~1\` | Откатывается | Очищается | **УДАЛЯЕТСЯ** | Нет (опасно!) |
| \`git revert HEAD\` | Добавляется новый коммит | Чистая | Откатывает правки коммита | **Да (рекомендуется)** |

## Конструктор команды отката

<!-- WIDGET:BUILDER -->

> [!DANGER]
> \`git reset --hard\` безвозвратно стирает **незакоммиченные** изменения в файлах. Если изменения уже были закоммичены, их всё еще можно достать через \`git reflog\`.
`,
    builder: {
      title: "Подбор команды отката коммитов",
      fields: [
        { id: "commits", label: "Сколько последних коммитов отменить", type: "number", default: "1" },
        { id: "target", label: "Или укажите конкретный хэш (опционально)", type: "text", default: "" }
      ],
      checks: [
        { id: "pushed", label: "Коммиты уже отправлены (git push)", default: false },
        { id: "keepFiles", label: "Сохранить изменения в файлах", default: true },
        { id: "keepStaged", label: "Оставить файлы в git add (staged)", default: false }
      ],
      generate: function (s) {
        const n = Math.max(1, parseInt(s.commits, 10) || 1);
        const ref = s.target.trim() || `HEAD~${n}`;
        if (s.pushed) {
          return {
            warning: "Для опубликованных коммитов используется git revert — он не переписывает историю коллег.",
            commands: s.target.trim()
              ? `git revert ${s.target.trim()}\ngit push`
              : `git revert HEAD~${n}..HEAD\ngit push`
          };
        }
        if (!s.keepFiles) {
          return {
            warning: "Внимание! Флаг --hard уничтожит все незакоммиченные правки в рабочей директории.",
            commands: `git reset --hard ${ref}`
          };
        }
        const mode = s.keepStaged ? "--soft" : "--mixed";
        return {
          warning: "",
          commands: `git reset ${mode} ${ref}`
        };
      }
    }
  },

  "lost-branch": {
    id: "lost-branch",
    category: "Спасение коммитов",
    title: "Удалил ветку или сделал reset --hard",
    subtitle: "Машина времени Git: восстанавливаем «потерянные» коммиты и удаленные ветки через git reflog.",
    danger: "safe",
    readTime: "3 мин",
    tags: ["reflog", "deleted branch", "recovery", "восстановление"],
    content: `
Если вы выполнили \`git branch -D feature/important\` или случайно откатили коммиты через \`git reset --hard\`, ваши данные **не удалены физически**. Git хранит журнал всех перемещений \`HEAD\` в локальной базе — \`reflog\`.

## Как выглядит спасение на графе

<!-- WIDGET:GRAPH:reflog -->

## Пошаговое восстановление

### Шаг 1. Найдите потерянный хэш коммита

\`\`\`bash
git reflog -n 15
\`\`\`

В выводе вы увидите список состояний вида:

\`\`\`text
d4e5f6a HEAD@{0}: reset: moving to HEAD~2
a1b2c3d HEAD@{1}: commit: Завершил оплату через Stripe
9f8e7d6 HEAD@{2}: checkout: moving from main to feature/payment
\`\`\`

### Шаг 2. Восстановите ветку из найденного хэша

<!-- WIDGET:BUILDER -->

> [!TIP]
> \`git reflog\` хранит записи только на **вашем компьютере** (по умолчанию 90 дней для достижимых и 30 дней для «висячих» коммитов). На удаленный сервер reflog не отправляется.
`,
    builder: {
      title: "Генератор восстановления из Reflog",
      fields: [
        { id: "hash", label: "Хэш коммита (или HEAD@{1})", type: "text", default: "a1b2c3d" },
        { id: "branch", label: "Имя восстанавливаемой ветки", type: "text", default: "feature/rescued" }
      ],
      checks: [
        { id: "switchNow", label: "Сразу переключиться на восстановленную ветку", default: true }
      ],
      generate: function (s) {
        const hash = (s.hash || "HEAD@{1}").trim();
        const branch = (s.branch || "feature/rescued").trim();
        return {
          warning: "",
          commands: s.switchNow
            ? `# Восстанавливаем ветку и сразу переходим в нее\ngit switch -c ${branch} ${hash}`
            : `# Восстанавливаем ветку без переключения\ngit branch ${branch} ${hash}`
        };
      }
    }
  },

  "undo-push": {
    id: "undo-push",
    category: "Спасение коммитов",
    title: "Нужно отменить последний git push",
    subtitle: "Сравнение безопасного отката (revert) и перезаписи удаленной ветки через --force-with-lease.",
    danger: "danger",
    readTime: "3 мин",
    tags: ["push", "force-with-lease", "revert", "origin", "секреты"],
    content: `
Тактика отмены \`git push\` зависит от одного вопроса: **работает ли кто-то еще в этой ветке?**

## Сравнение стратегий на графе

<!-- WIDGET:GRAPH:undo-push -->

## Почему \`--force-with-lease\` лучше обычного \`--force\`

Обычный \`git push --force\` вслепую затирает удаленную ветку. Если коллега успел запушить туда коммит 10 секунд назад, вы уничтожите его работу.

Флаг \`--force-with-lease\` сначала проверяет: не изменилась ли ветка на сервере с момента вашего последнего \`fetch\`. Если изменилась — Git безопасно прервет отправку.

## Конструктор отмены push

<!-- WIDGET:BUILDER -->

> [!DANGER]
> **Если вы случайно запушили API-ключ или пароль:** простого \`revert\` или \`force push\` недостаточно! Считайте секрет скомпрометированным — **немедленно перевыпустите (rotate) токен**, а уже потом чистите историю.
`,
    builder: {
      title: "Конструктор отмены push",
      fields: [
        { id: "branch", label: "Имя ветки", type: "text", default: "feature/login" },
        { id: "remote", label: "Remote", type: "text", default: "origin" }
      ],
      checks: [
        { id: "shared", label: "Это общая ветка (main / develop) или с ней работают коллеги", default: true }
      ],
      generate: function (s) {
        const br = (s.branch || "main").trim();
        const rem = (s.remote || "origin").trim();
        if (s.shared) {
          return {
            warning: "",
            commands: `# Безопасный откат без переписывания общей истории\ngit revert HEAD\ngit push ${rem} ${br}`
          };
        }
        return {
          warning: "Операция перепишет историю удаленной ветки. Используйте только в личной фича-ветке!",
          commands: `# Откатываем последний коммит локально (файлы сохраняются)\ngit reset --soft HEAD~1\n# Безопасный force-push с проверкой чужих коммитов\ngit push --force-with-lease ${rem} ${br}`
        };
      }
    }
  },

  "rebase-squash": {
    id: "rebase-squash",
    category: "Работа с историей",
    title: "Rebase и склейка коммитов (Squash)",
    subtitle: "Превращаем 10 коммитов «fix», «wip», «теперь точно» в чистую линейную историю перед Pull Request.",
    danger: "caution",
    readTime: "4 мин",
    tags: ["rebase", "squash", "interactive", "merge", "чистая история"],
    content: `
Перед отправкой Pull Request полезно актуализировать свою ветку относительно \`main\` и объединить мелкие черновые коммиты в один логический.

## Merge vs Rebase на графе

<!-- WIDGET:GRAPH:rebase -->

## Интерактивный Squash последних N коммитов

\`\`\`bash
# Объединить последние 4 коммита
git rebase -i HEAD~4
\`\`\`

В открывшемся редакторе оставьте \`pick\` у самого верхнего коммита, а у остальных замените \`pick\` на \`squash\` (или \`fixup\`, если не нужно сохранять их сообщения):

\`\`\`text
pick   8f1a2b3 feat: добавить корзину покупок
fixup  9c4d5e6 wip
fixup  1a2b3c4 fix typo
squash 7e8f9a0 test: покрыть корзину юнит-тестами
\`\`\`

## Экстренный выход из конфликта Rebase

Если во время \`rebase\` возникли сложные конфликты и вы хотите всё вернуть как было до начала операции:

\`\`\`bash
git rebase --abort
\`\`\`
`
  },

  "git-bisect": {
    id: "git-bisect",
    category: "Работа с историей",
    title: "Поиск бага за O(log N) через git bisect",
    subtitle: "Бинарный поиск по истории коммитов: находим точный коммит, сломавший продакшен, среди 1000 изменений за 10 шагов.",
    danger: "safe",
    readTime: "3 мин",
    tags: ["bisect", "debug", "bug", "поиск бага", "автоматизация"],
    content: `
Когда вчера всё работало, а сегодня после 200 коммитов упал тест, ручной перебор займет часы. \`git bisect\` делит историю пополам на каждом шаге.

## Ручной запуск bisect

\`\`\`bash
# 1. Запускаем бинарный поиск
git bisect start

# 2. Помечаем текущий коммит как сломанный
git bisect bad

# 3. Указываем старый коммит или тег, где баг точно не воспроизводился
git bisect good v1.4.0
\`\`\`

На каждом шаге Git переключает вас на середину диапазона. Вы проверяете код и вводите:
- \`git bisect good\` — если бага нет
- \`git bisect bad\` — если баг есть

После нахождения виновного коммита обязательно завершите сессию:

\`\`\`bash
git bisect reset
\`\`\`

## Полная автоматизация через скрипт теста

Если у вас есть автотест (например, \`npm test\`), Git найдет виновный коммит вообще без вашего участия:

\`\`\`bash
git bisect start HEAD v1.4.0
git bisect run npm test
git bisect reset
\`\`\`

> [!TIP]
> Команда \`git bisect run\` считает коммит хорошим, если скрипт вернул код возврата \`0\`, и плохим — если код от \`1\` до \`127\` (кроме \`125\`, означающего «пропустить этот коммит»).
`
  },

  "git-config": {
    id: "git-config",
    category: "Настройка и защита",
    title: "Боевой .gitconfig и полезные алиасы",
    subtitle: "Настройки, которые экономят часы работы и предотвращают случайные ошибки в командной разработке.",
    danger: "safe",
    readTime: "3 мин",
    tags: ["config", "alias", "rerere", "autosetupremote", "настройка"],
    content: `
Несколько строк в \`~/.gitconfig\` радикально улучшают опыт работы с Git.

## Рекомендуемые глобальные настройки

\`\`\`bash
# Автоматически привязывать новую локальную ветку к origin при первом git push
git config --global push.autoSetupRemote true

# Запоминать, как вы решали конфликты, и автоматически применять решения (Reuse Recorded Resolution)
git config --global rerere.enabled true

# Делать pull через rebase, чтобы не плодить лишние merge-коммиты
git config --global pull.rebase true

# Использовать main как ветку по умолчанию в новых репозиториях
git config --global init.defaultBranch main
\`\`\`

## Красивый граф и спасательные алиасы

\`\`\`bash
# Компактный цветной граф коммитов в терминале: git lg
git config --global alias.lg "log --graph --abbrev-commit --decorate --format=format:'%C(bold blue)%h%C(reset) - %C(bold green)(%ar)%C(reset) %C(white)%s%C(reset) %C(dim white)- %an%C(reset)%C(auto)%d%C(reset)' --all"

# Быстрая отмена последнего коммита с сохранением файлов: git undo
git config --global alias.undo "reset --soft HEAD~1"

# Дополнить последний коммит без редактирования сообщения: git oops
git config --global alias.oops "commit --amend --no-edit"
\`\`\`

> [!TIP]
> После добавления алиаса \`git lg\` попробуйте запустить его в любом рабочем проекте — вы получите наглядное дерево веток прямо в консоли VS Code.
`
  }
};

/* Дерево решений для Мастера спасения */
window.GitRescueApp.RESCUE_WIZARD = {
  start: {
    question: "Что именно случилось в вашем репозитории?",
    options: [
      {
        label: "Закоммитил не в ту ветку (например, в main)",
        desc: "Нужно перенести коммиты в новую ветку и почистить текущую",
        next: "wrong_branch_pushed"
      },
      {
        label: "Удалил нужную ветку или сделал git reset --hard",
        desc: "Коммиты исчезли из git log, нужно вернуть их обратно",
        next: "result_reflog"
      },
      {
        label: "Нужно отменить последний коммит (или исправить его)",
        desc: "Забыл добавить файл, опечатка в сообщении или лишние правки",
        next: "undo_commit_pushed"
      },
      {
        label: "Застрял в конфликтах merge / rebase / cherry-pick",
        desc: "Всё красное, хочу безопасно откатиться к состоянию до команды",
        next: "result_abort"
      }
    ]
  },

  wrong_branch_pushed: {
    question: "Вы уже успели выполнить git push в эту ветку?",
    options: [
      {
        label: "Нет, коммиты пока только локально",
        desc: "Никто из команды их еще не видел",
        next: "result_move_local"
      },
      {
        label: "Да, уже запушил на сервер (GitHub/GitLab)",
        desc: "Ветка общая и может использоваться коллегами",
        next: "result_move_pushed"
      }
    ]
  },

  undo_commit_pushed: {
    question: "Коммит уже был отправлен через git push?",
    options: [
      {
        label: "Нет, коммит локальный — хочу просто доправить код/сообщение",
        desc: "Сохранить все изменения в рабочей папке",
        next: "result_soft_reset"
      },
      {
        label: "Нет, хочу полностью стереть коммит и изменения",
        desc: "Удалить код последнего коммита без следа",
        next: "result_hard_reset"
      },
      {
        label: "Да, уже запушил в общую ветку",
        desc: "Нужен безопасный откат без --force",
        next: "result_revert"
      }
    ]
  },

  result_move_local: {
    result: true,
    risk: "safe",
    riskLabel: "Безопасно (локально)",
    title: "Перенос локальных коммитов в новую ветку",
    summary: "Создаем новую ветку на текущем коммите, откатываем main назад и переключаемся в новую ветку.",
    commands: `git branch feature/my-work\ngit reset --hard HEAD~1\ngit switch feature/my-work`,
    articleSlug: "wrong-branch"
  },

  result_move_pushed: {
    result: true,
    risk: "caution",
    riskLabel: "Безопасно для команды",
    title: "Перенос уже опубликованных коммитов",
    summary: "Сохраняем коммиты в новую ветку, а в общей ветке создаем обратный коммит через revert.",
    commands: `git branch feature/my-work\ngit revert HEAD\ngit push\ngit switch feature/my-work`,
    articleSlug: "wrong-branch"
  },

  result_reflog: {
    result: true,
    risk: "safe",
    riskLabel: "Спасение через Reflog",
    title: "Восстановление потерянной ветки / коммита",
    summary: "Ищем последний валидный хэш коммита в журнале HEAD и создаем на нем новую ветку.",
    commands: `# 1. Найдите нужный хэш (например, a1b2c3d)\ngit reflog -n 15\n\n# 2. Восстановите ветку из найденного хэша\ngit switch -c rescued-branch a1b2c3d`,
    articleSlug: "lost-branch"
  },

  result_soft_reset: {
    result: true,
    risk: "safe",
    riskLabel: "Файлы сохранятся",
    title: "Мягкий откат последнего коммита",
    summary: "Коммит исчезнет из истории, но все ваши правки останутся в индексе (staged) и файлах.",
    commands: `git reset --soft HEAD~1\n# Если нужно просто быстро добавить забытый файл в последний коммит:\n# git add . && git commit --amend --no-edit`,
    articleSlug: "reset-vs-revert"
  },

  result_hard_reset: {
    result: true,
    risk: "danger",
    riskLabel: "Опасно: стирает файлы",
    title: "Жесткий откат последнего коммита",
    summary: "Удаляет последний коммит и очищает все незакоммиченные изменения. Убедитесь, что нет нужных правок.",
    commands: `git reset --hard HEAD~1`,
    articleSlug: "reset-vs-revert"
  },

  result_revert: {
    result: true,
    risk: "safe",
    riskLabel: "Безопасно для общих веток",
    title: "Отмена опубликованного коммита через Revert",
    summary: "Создает новый коммит, который зеркально отменяет изменения предыдущего, не ломая историю коллег.",
    commands: `git revert HEAD\ngit push`,
    articleSlug: "undo-push"
  },

  result_abort: {
    result: true,
    risk: "safe",
    riskLabel: "Безопасный откат операции",
    title: "Экстренная отмена зависшего merge / rebase",
    summary: "Выполните команду, соответствующую операции, в которой вы застряли:",
    commands: `# Если конфликт при слиянии (merge):\ngit merge --abort\n\n# Если конфликт при перебазировании (rebase):\ngit rebase --abort\n\n# Если конфликт при cherry-pick:\ngit cherry-pick --abort`,
    articleSlug: "rebase-squash"
  }
};