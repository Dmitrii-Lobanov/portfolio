import type * as English from "./kanban";

type Translated<T> = T extends string
  ? string
  : { [K in keyof T]: Translated<T[K]> };

export const kanbanRussian = {
  guarantees: [
    {
      number: "01",
      title: "Показать движение",
      copy: "Оптимистичное перемещение даёт мгновенный отклик.",
    },
    {
      number: "02",
      title: "Сохранить запрос",
      copy: "При неизвестном результате повтор использует исходный запрос.",
    },
    {
      number: "03",
      title: "Сравнить ревизии",
      copy: "Старый ответ не заменяет новое подтверждённое положение.",
    },
    {
      number: "04",
      title: "Обновить доску",
      copy: "Новая ревизия доски запускает загрузку свежего снимка.",
    },
  ],
  decisions: [
    {
      signal: "Потерянный ответ",
      title: "Ответ потерялся. Перемещение могло сохраниться.",
      copy: "Во вкладке B перемещение уже видно, а вкладка A не получает подтверждения. После одной неудачной автоматической попытки она предлагает «Retry move». Клиент знает, какой запрос отправил, но ещё не знает его результат.",
      decision:
        "Я сохраняю исходный ID операции, данные запроса и ожидаемую ревизию перемещения. Немедленный откат с сообщением об ошибке мог бы скрыть уже сохранённое действие. API записывает результат вместе с перемещением: повторный запрос возвращает прежний успех, не перемещая карточку снова. Затем клиент обновляет доску.",
      result: "То же действие · тот же ID операции",
    },
    {
      signal: "Запоздавший ответ",
      title: "Старый ответ не отменяет новое перемещение.",
      copy: "Вкладка A перемещает карточку в In Progress. Вкладка B видит её там и переносит в Done. Новый снимок доски приходит во вкладку A раньше ответа на первый запрос. Пока ответ задержан, интерфейс ещё может показывать оптимистичное перемещение.",
      decision:
        "В функции обновления состояния я сравниваю ревизию из ответа с текущей подтверждённой ревизией задачи. Старая или равная ревизия не заменяет новое положение. Когда ожидание ответа заканчивается, карточка оказывается в Done. Для этого API должен выдавать упорядоченные ревизии перемещений.",
      result: "Сравнение ревизий · новое положение сохранено",
    },
    {
      signal: "Переподключение",
      title: "Восстановить доску одним снимком.",
      copy: "Пока обновления приостановлены, вкладка A показывает Todo, хотя во вкладке B карточку уже перенесли в Done. У вкладки A нет своего запроса для повтора — только устаревший снимок доски.",
      decision:
        "При переподключении сервер сообщает текущую ревизию доски через SSE. Я сравниваю её с ревизией в кэше и запрашиваю свежий снимок, только если клиент отстал. Для небольшой доски это проще, чем воспроизводить события и восстанавливать позицию в потоке. Цена решения — загрузка всей доски, даже если изменилась одна карточка.",
      result: "Новая ревизия доски · свежий снимок",
    },
  ],
  delivery: [
    ["Клиент", "React 19 · TypeScript · TanStack Query"],
    ["API", "NestJS · Fastify · общие контракты"],
    ["Данные", "PostgreSQL · миграции Prisma"],
    ["Проверки", "Модульные, компонентные тесты, тесты API и базы"],
    ["Релиз", "GitHub Actions · Vercel · Render"],
  ],
} satisfies Translated<typeof English>;

export const kanbanRussianProject = {
  name: "Reliable Kanban",
  label: "Независимый продукт · Надёжность асинхронных операций",
  status: "Доступен",
  summary:
    "Совместная доска на React: перемещения согласуются между вкладками, даже если ответ потерялся, пришёл позже или обновления были пропущены.",
  role: "Продуктовый инженер",
  period: "2026",
  scale: "Веб-приложение · API · база данных",
  outcome:
    "Потерянный ответ можно восстановить повтором. Запоздавший ответ не отменяет новое положение. После переподключения доска обновляется.",
};

export const kanbanCopy = {
  en: {
    tension: "01 / Product tension",
    title: "Moving a card is easy.",
    subtitle: " Keeping the move trustworthy is the work.",
    intro:
      "Two people move the same card. A reply disappears, an older success arrives last, or a tab misses a live update. I designed the frontend to separate the outcome of a request from the latest position of the card.",
    lifecycle: "Task update lifecycle",
    loop: "Task update / reliability loop",
    observing: " System observing",
    intent: "Client intent",
    durable: "Durable task state",
    decisions: "02 / Reliability decisions",
    decisionTitle: "Three failures. Three frontend decisions.",
    decisionDescription:
      "Each scenario shows what the user sees, what the client knows, and what evidence it needs next. Watch the exact moment or reproduce it in two signed-in tabs on the same board.",
    production: "03 / Production shape",
    productionTitle: "Server truth can change. Your draft stays.",
    repo: "I keep unsaved edits separate from confirmed task data, keyed by task ID. A remote move does not erase the open draft. After a remote deletion, the draft remains available to copy, create a new card, or discard.",
    scenario:
      "Drafts and unresolved move requests live in memory for the mounted board session; they do not survive a page reload. API receipts currently have no expiry policy. A bounded retry window is still an open design decision.",
    tests:
      "The repository includes synchronization tests and instructions for deliberately hiding replies or pausing the stream. The demo shows controlled failures, not production incidents.",
    layers: "Production system layers from web to delivery",
    commit: "Commit",
    verified: "Verified",
    deployed: "Deployed",
  },
  ru: {
    tension: "01 / Задача продукта",
    title: "Карточка перемещается сразу.",
    subtitle: " Важно корректно сохранить изменение.",
    intro:
      "Два человека перемещают одну карточку. Ответ теряется, старое подтверждение приходит последним или вкладка пропускает обновление. Я разделяю два вопроса: что произошло с запросом и где карточка должна находиться сейчас.",
    lifecycle: "Жизненный цикл обновления задачи",
    loop: "Путь обновления задачи",
    observing: " Ожидание ответа",
    intent: "Действие",
    durable: "Запись на сервере",
    decisions: "02 / Решения для надёжности",
    decisionTitle: "Три сбоя. Три решения на клиенте.",
    decisionDescription:
      "В каждом сценарии — что видит пользователь, что знает клиент и какие данные нужны дальше. Можно открыть нужный момент видео или повторить сценарий в двух вкладках одной доски после входа в аккаунт.",
    production: "03 / Как устроен продукт",
    productionTitle: "Доска меняется. Черновик остаётся.",
    repo: "Я храню несохранённые правки отдельно от подтверждённых данных, по ID задачи. Перемещение в другой вкладке не стирает открытый черновик. После удаления в другой вкладке его можно скопировать, превратить в новую карточку или отбросить.",
    scenario:
      "Черновики и запросы с неизвестным результатом хранятся в памяти, пока доска открыта, и теряются при перезагрузке страницы. У записей о выполненных операциях в API пока нет срока хранения; ограниченное окно повтора ещё предстоит определить.",
    tests:
      "В репозитории есть тесты синхронизации и инструкции, как скрыть ответы или приостановить поток событий. В демо сбои вызваны специально; это не рассказ о производственных инцидентах.",
    layers: "Слои системы от клиента до развёртывания",
    commit: "Коммит",
    verified: "Проверка",
    deployed: "Релиз",
  },
} as const;
