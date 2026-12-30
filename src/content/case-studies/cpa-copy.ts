export const cpaCopy = {
  en: {
    platform: [
      {
        id: "overview",
        question: "Who sees the results?",
        answer:
          "Managers checked conversions across the network. Partners tracked how their own offers performed.",
        name: "Overview",
        label: "01 / Product system",
        title: "Two sides of one offer",
        lead: "A manager configured an offer. A partner chose it and tracked the results.",
        detail:
          "I built both interfaces. As business rules changed, I needed to keep the permissions for each role clear, even when one person used both.",
      },
      {
        id: "manager",
        question: "Who gets the alert?",
        answer:
          "The manager does. Opening a partner’s account changes the working view while chat and notifications stay with the original session.",
        name: "Manager",
        label: "Manager / Operations",
        title: "When a partner needed help",
        lead: "Managers configured products, checked conversion statistics and handled documents and approvals across the partner network.",
        detail:
          "Sometimes a manager needed to see the platform exactly as a partner saw it. They could open that partner’s account while keeping their own chat and notifications.",
      },
      {
        id: "partner",
        question: "Which partner is active?",
        answer:
          "Each browser tab remembers its own partner ID. A manager can compare two accounts side by side without switching the other tab.",
        name: "Partner",
        label: "Partner / Self-service",
        title: "What the partner saw",
        lead: "Partners could complete onboarding and sign documents themselves. They also had access to a quiz, the Academy and support.",
        detail:
          "A partner could choose an offer and track its performance. When a manager opened that view, the backend still checked permissions on every request.",
      },
      {
        id: "foundation",
        question: "What do the bays represent?",
        answer:
          "The five bays stand for authentication, routing, UI components, APIs and events. Both interfaces used all five.",
        name: "Foundation",
        label: "Shared foundation",
        title: "Why one application?",
        lead: "Both teams shipped together and shared authentication, routing, UI components, APIs and events. Separate deployments would have added coordination work.",
        detail:
          "I defined how the modules communicated inside one frontend. The tricky part was deciding whose identity to send with each request.",
      },
    ],
    identity: {
      label: "02 / Request identity",
      title: "Whose request is it?",
      lead: "One manager could work as two partners in separate browser tabs. Chat and notifications still belonged to the manager.",
      detail:
        "I kept each tab’s partner ID in sessionStorage. For partner requests, the frontend used that ID to look up a short-lived token in memory.",
      prompt: "Choose a request to trace",
      origins: ["Tab A", "Manager", "Tab B"],
      actions: ["View stats", "Open chat", "View stats"],
      owners: ["Partner 1842", "Manager", "Partner 7291"],
      routes: [
        "Tab A → ID 1842 → partner token",
        "Chat → original session",
        "Tab B → ID 7291 → partner token",
      ],
      backend:
        "The server authenticates every request, checks permissions and uses both identities for audit context when a manager acts for a partner.",
    },
    architecture: "03 / Architecture",
    architectureTitle: "Data changed shape at deliberate boundaries.",
    architectureDescription:
      "An MVVM-inspired flow kept transport models away from view concerns. Components received UI-ready data instead of interpreting backend responses themselves.",
    flow: "Data flow from backend models to React interface",
    backend: "Backend",
    models: "Domain models",
    access: "Data access",
    viewModel: "View model",
    hooks: "Hooks + selectors",
    interface: "Interface",
    react: "React components",
    ownership: "State ownership matrix",
    factors: "Authority × lifetime × update radius",
    decisions: "04 / Decisions",
    decisionsTitle: "Architecture followed the constraints.",
    decisionsDescription:
      "The important choices were less about picking libraries and more about making ownership, identity and change safe at product scale.",
    why: "Why this fit",
    contribution: "05 / Contribution",
    contributionTitle: "Built inside a living product.",
    contributionDescription:
      "I built the frontend from scratch, defined its architecture and state-management approach, and owned delivery for critical workflows. From requirements through release, I worked with product, design, backend, and QA. I was promoted to Senior in January 2024.",
    pressure: "Product pressure",
    action: "My contribution",
    result: "Observed result",
    notes: "Related field notes",
    performance: "React performance investigation",
    system: "Frontend system design",
    workflows: "Product workflows",
    confidentiality:
      "The diagrams use simplified flows and generalized domain names. They contain no proprietary source code, customer data, or internal system details.",
  },
  ru: {
    platform: [
      {
        id: "overview",
        question: "Кто видит результаты?",
        answer:
          "Менеджеры следили за конверсиями по всей сети. Партнёры видели результаты своих предложений.",
        name: "Обзор",
        label: "01 / Устройство продукта",
        title: "Один оффер, две роли",
        lead: "Менеджер настраивал оффер. Партнёр выбирал его и следил за результатами.",
        detail:
          "Я разрабатывал оба интерфейса. Бизнес-правила менялись, но права менеджера и партнёра нужно было разграничивать, даже если один человек совмещал обе роли.",
      },
      {
        id: "manager",
        question: "Кому придёт уведомление?",
        answer:
          "Менеджеру. Когда он открывал кабинет партнёра, чат и уведомления оставались привязаны к исходной сессии менеджера.",
        name: "Менеджер",
        label: "Менеджер / Работа с партнёрами",
        title: "Когда партнёру нужна помощь",
        lead: "Менеджеры настраивали продукты, проверяли статистику конверсий, работали с документами и проводили согласования.",
        detail:
          "Иногда менеджеру нужно было увидеть кабинет глазами партнёра. Он мог войти от его имени, сохранив собственный чат и уведомления.",
      },
      {
        id: "partner",
        question: "Чей кабинет открыт?",
        answer:
          "Каждая вкладка хранит свой ID партнёра. Менеджер мог сравнивать два кабинета рядом, не меняя партнёра в соседней вкладке.",
        name: "Партнёр",
        label: "Партнёр / Личный кабинет",
        title: "Что видел партнёр",
        lead: "Партнёры сами проходили онбординг и подписывали документы. В кабинете им были доступны тест, Академия и поддержка.",
        detail:
          "Партнёр выбирал оффер и следил за результатами. Когда в кабинет входил менеджер, сервер по-прежнему проверял права при каждом запросе.",
      },
      {
        id: "foundation",
        question: "Что означают пять блоков?",
        answer:
          "Оба интерфейса использовали пять общих элементов — аутентификацию, маршрутизацию, компоненты интерфейса, API и события.",
        name: "Основа",
        label: "Общая основа",
        title: "Почему одно приложение?",
        lead: "Мы выпускали оба интерфейса вместе. Оба использовали общую авторизацию, маршрутизацию, компоненты, API и события. Раздельные релизы потребовали бы лишних согласований.",
        detail:
          "Я разделил фронтенд на модули и определил, как они взаимодействуют. Сложнее всего было решить, от чьего имени отправлять каждый запрос.",
      },
    ],
    identity: {
      label: "02 / Контекст запроса",
      title: "От чьего имени идёт запрос?",
      lead: "Менеджер мог работать от имени двух партнёров в разных вкладках. Чат и уведомления при этом оставались у менеджера.",
      detail:
        "Я сохранял ID партнёра в sessionStorage каждой вкладки. Для запросов от имени партнёра фронтенд по этому ID находил в памяти краткоживущий токен.",
      prompt: "Выберите запрос и проследите его путь",
      origins: ["Вкладка A", "Менеджер", "Вкладка B"],
      actions: ["Статистика", "Открыть чат", "Статистика"],
      owners: ["Партнёр 1842", "Менеджер", "Партнёр 7291"],
      routes: [
        "Вкладка A → ID 1842 → токен партнёра",
        "Чат → исходная сессия",
        "Вкладка B → ID 7291 → токен партнёра",
      ],
      backend:
        "Сервер проверяет подлинность каждого запроса и права доступа, а для аудита учитывает, кто и от чьего имени действует.",
    },
    architecture: "03 / Архитектура",
    architectureTitle: "Как данные проходят через слои",
    architectureDescription:
      "Подход на основе MVVM отделял модели API от логики представления. Компоненты получали готовые данные и не разбирали ответы сервера сами.",
    flow: "Путь данных от моделей сервера до интерфейса React",
    backend: "Сервер",
    models: "Доменные модели",
    access: "Доступ к данным",
    viewModel: "Модель представления",
    hooks: "Хуки и селекторы",
    interface: "Интерфейс",
    react: "Компоненты React",
    ownership: "Распределение состояния",
    factors: "Источник × срок жизни × область обновления",
    decisions: "04 / Решения",
    decisionsTitle: "Архитектуру определяли ограничения продукта",
    decisionsDescription:
      "Главные решения касались того, кто владеет данными, от чьего имени выполняется запрос и как безопасно вносить изменения в работающий продукт.",
    why: "Почему это подошло",
    contribution: "05 / Мой вклад",
    contributionTitle: "Разработка и развитие продукта",
    contributionDescription:
      "Я разработал фронтенд с нуля, определил архитектуру и подход к управлению состоянием, отвечал за выпуск ключевых сценариев. От требований до релиза я работал с продуктовой командой, дизайнерами, бэкенд-разработчиками и QA. В январе 2024 года меня повысили до Senior.",
    pressure: "Проблема",
    action: "Что я сделал",
    result: "Результат",
    notes: "Материалы по теме",
    performance: "Разбор производительности React",
    system: "Архитектура фронтенда",
    workflows: "Рабочие процессы продукта",
    confidentiality:
      "На схемах показаны упрощённые сценарии и обобщённые названия доменов. В них нет закрытого исходного кода, данных клиентов или внутренних деталей системы.",
  },
} as const;
