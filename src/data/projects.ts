/**
 * Единый реестр проектов и метаданных платформ.
 *
 * Как заменить карточку-заготовку на реальный проект:
 * 1. Сохраните скриншот или превью (16:10 или 16:9, .webp / .png, ширина 1280px+) в `public/images/`.
 * 2. Найдите нужный слот (`WEB-01` .. `WIN-02`) ниже или добавьте новый объект в `PROJECTS`.
 * 3. Поставьте `isTemplate: false`, замените `title`, `summary`, `problem`, `solution`,
 *    `highlights`, `stack`, `image` и укажите реальные ссылки:
 *    - `liveUrl` — ссылка на рабочий сайт / веб-приложение;
 *    - `downloadUrl` — ссылка на релиз (.apk / .aab / .exe / .msix / Google Play / GitHub Releases);
 *    - `repoUrl` — ссылка на исходный код (GitHub / GitLab).
 * 4. После сохранения счётчики, фильтры, поиск, карточки и шторка кейса обновятся автоматически.
 */

export type PlatformKey = 'web' | 'android' | 'windows';

export interface PlatformMeta {
  key: PlatformKey;
  label: string;
  sectionTitle: string;
  heroSubtitle: string;
  formatShort: string;
  accentColor: string;
  pillInk: string;
  pillBg: string;
  sectionDescription: string;
  sectionStack: string;
  filterCta: string;
}

export interface Project {
  id: string;
  slotCode: string;
  platform: PlatformKey;
  /** Установите `false` после наполнения реальным кейсом — бейдж «Заготовка» исчезнет */
  isTemplate: boolean;
  title: string;
  year: string;
  releaseFormat: string;
  summary: string;
  stack: string[];
  image: string;
  imageAlt: string;
  problem: string;
  solution: string;
  highlights: string[];
  replaceHint: string;
  liveUrl?: string;
  downloadUrl?: string;
  repoUrl?: string;
}

export const PLATFORM_ORDER: PlatformKey[] = ['web', 'android', 'windows'];

export const PLATFORM_META: Record<PlatformKey, PlatformMeta> = {
  web: {
    key: 'web',
    label: 'Веб-сайты',
    sectionTitle: 'Веб-сайты',
    heroSubtitle: 'Сайты, веб-приложения и интерфейсы',
    formatShort: 'Web / PWA',
    accentColor: '#0052FF',
    pillInk: '#003EC4',
    pillBg: '#EBF1FF',
    sectionDescription:
      'Проектирую и собираю быстрые сайты, лендинги, каталоги и интерактивные веб-приложения с чистой вёрсткой и адаптивностью.',
    sectionStack: 'Astro · React · TypeScript · Tailwind · Деплой и настройка домена',
    filterCta: 'Показать веб-слоты',
  },
  android: {
    key: 'android',
    label: 'Android',
    sectionTitle: 'Android-приложения',
    heroSubtitle: 'Мобильные приложения и клиентские утилиты',
    formatShort: 'APK / AAB',
    accentColor: '#0D7A5F',
    pillInk: '#095C47',
    pillBg: '#E8F6F1',
    sectionDescription:
      'Создаю мобильные приложения для Android с понятными сценариями, локальным кэшированием, работой с API и нативными паттернами навигации.',
    sectionStack: 'Kotlin · Jetpack Compose · Room · Сборка APK / AAB',
    filterCta: 'Показать Android-слоты',
  },
  windows: {
    key: 'windows',
    label: 'Windows',
    sectionTitle: 'Windows-приложения',
    heroSubtitle: 'Десктопные программы и утилиты',
    formatShort: 'EXE / MSIX',
    accentColor: '#2B4C7E',
    pillInk: '#1E3A63',
    pillBg: '#EBF1F8',
    sectionDescription:
      'Делаю прикладные программы и утилиты для Windows: автоматизация рутинных действий, обработка файлов, локальные базы и интерфейсы без лишней нагрузки.',
    sectionStack: 'Python (Qt/PySide6) · C# (.NET / WPF) · SQLite · Сборка EXE / Installer',
    filterCta: 'Показать Windows-слоты',
  },
};

export const PROJECTS: Project[] = [
  {
    id: 'web-01',
    slotCode: 'WEB-01',
    platform: 'web',
    isTemplate: true,
    title: 'Корпоративный сайт и интерактивный каталог',
    year: '2025',
    releaseFormat: 'Веб-сайт · Статика + SSR',
    summary:
      'Заготовка под реальный веб-проект: быстрая посадочная страница или многостраничный сайт с фильтрацией, адаптивом и формой обратной связи.',
    stack: ['Astro', 'TypeScript', 'Tailwind CSS', 'React'],
    image: '/images/slot-web-01.svg',
    imageAlt: 'Студийное превью слота WEB-01 — светлый интерфейс корпоративного веб-сайта в окне браузера',
    problem:
      'Здесь будет описана бизнес-задача реального сайта: какая аудитория приходит на страницу, какую проблему решает продукт и что пользователь должен сделать за первый визит.',
    solution:
      'Архитектура с быстрой генерацией страниц, семантической вёрсткой, адаптацией под смартфоны и интерактивными фильтрами без лишней нагрузки на браузер.',
    highlights: [
      'Высокая скорость загрузки и корректная работа на экранах от 390px до 1440px',
      'Интерактивный поиск и фильтрация контента без перезагрузки страницы',
      'Продуманная структура для SEO, мета-тегов и подключения аналитики',
    ],
    replaceHint:
      'Замените объект WEB-01 в src/data/projects.ts и превью /images/slot-web-01.svg (или подключите свой .webp/.png скриншот).',
  },
  {
    id: 'web-02',
    slotCode: 'WEB-02',
    platform: 'web',
    isTemplate: true,
    title: 'Веб-приложение с рабочим кабинетом',
    year: '2025',
    releaseFormat: 'Web App · SPA / API',
    summary:
      'Заготовка под сервисный веб-продукт: личный кабинет, работа с таблицами, фильтрами, формами и клиентским состоянием.',
    stack: ['React', 'TypeScript', 'REST API', 'Tailwind CSS'],
    image: '/images/slot-web-02.svg',
    imageAlt: 'Студийное превью слота WEB-02 — веб-приложение с рабочим кабинетом на экране ноутбука',
    problem:
      'Место для описания реального веб-сервиса или панели управления: какие данные обрабатывает пользователь и почему старый процесс был неудобным.',
    solution:
      'Чистая компонентная архитектура с чёткими состояниями загрузки, пустых экранов и ошибок, а также быстрым откликом интерфейса при работе с большими списками.',
    highlights: [
      'Сложные формы с мгновенной валидацией и понятной обратной связью',
      'Гибкая фильтрация, сортировка и сохранение настроек отображения',
      'Интеграция с серверным API и защита пользовательских сценариев',
    ],
    replaceHint:
      'Замените объект WEB-02 в src/data/projects.ts и превью /images/slot-web-02.svg (или подключите свой .webp/.png скриншот).',
  },
  {
    id: 'android-01',
    slotCode: 'AND-01',
    platform: 'android',
    isTemplate: true,
    title: 'Мобильный трекер задач и личных сценариев',
    year: '2025',
    releaseFormat: 'Android · APK / AAB',
    summary:
      'Заготовка под реальное Android-приложение: быстрый запуск, локальное хранение данных без интернета и понятная навигация одной рукой.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room', 'Coroutines'],
    image: '/images/slot-android-01.svg',
    imageAlt: 'Студийное превью слота AND-01 — два Android-смартфона со светлой и тёмной темой трекера задач',
    problem:
      'Здесь появится описание реального Android-приложения: для каких повседневных действий оно создано и на каких устройствах используется.',
    solution:
      'Нативный интерфейс с плавными переходами, локальной базой данных Room для мгновенного отклика офлайн и поддержкой системной тёмной темы.',
    highlights: [
      'Офлайн-режим: все записи доступны сразу без ожидания ответа сети',
      'Адаптивная вёрстка под разные диагонали экранов и жесты Android',
      'Аккуратная работа с фоновыми напоминаниями и энергопотреблением',
    ],
    replaceHint:
      'Замените объект AND-01 в src/data/projects.ts и превью /images/slot-android-01.svg (или подключите свой .webp/.png скриншот).',
  },
  {
    id: 'android-02',
    slotCode: 'AND-02',
    platform: 'android',
    isTemplate: true,
    title: 'Клиентское приложение с картой и уведомлениями',
    year: '2025',
    releaseFormat: 'Android · APK / Play Store',
    summary:
      'Заготовка под сетевое мобильное приложение: синхронизация с сервером, геолокация, push-уведомления и кэширование.',
    stack: ['Kotlin', 'MVVM', 'Retrofit', 'Firebase'],
    image: '/images/slot-android-02.svg',
    imageAlt: 'Студийное превью слота AND-02 — Android-смартфон с интерфейсом карты, маршрута и нижней карточки',
    problem:
      'Блок под историю реального мобильного клиента: как пользователь взаимодействует с сервисом в дороге и какие данные получает в реальном времени.',
    solution:
      'Слой синхронизации с отказоустойчивым кэшем, экранами статусов при слабом соединении и удобной нижней шторкой для быстрых действий.',
    highlights: [
      'Корректная обработка потери сети с автоматическим доотправлением данных',
      'Удобные карточки поверх карты и быстрый переход к деталям объекта',
      'Чистая архитектура слоёв для простого добавления новых экранов',
    ],
    replaceHint:
      'Замените объект AND-02 в src/data/projects.ts и превью /images/slot-android-02.svg (или подключите свой .webp/.png скриншот).',
  },
  {
    id: 'windows-01',
    slotCode: 'WIN-01',
    platform: 'windows',
    isTemplate: true,
    title: 'Утилита автоматизации и пакетной обработки',
    year: '2025',
    releaseFormat: 'Windows · EXE / Portable',
    summary:
      'Заготовка под десктоп-инструмент для Windows: быстрая обработка локальных файлов, горячие клавиши, журнал операций и работа в трее.',
    stack: ['Python', 'PySide6 / Qt', 'WinAPI', 'PyInstaller'],
    image: '/images/slot-windows-01.svg',
    imageAlt: 'Студийное превью слота WIN-01 — настольный монитор с окном Windows-утилиты пакетной обработки',
    problem:
      'Описание реальной рутинной задачи на ПК, которую программа автоматизирует: обработка файлов, конвертация данных или управление локальными процессами.',
    solution:
      'Лёгкое десктопное приложение с многопоточной очередью задач, чтобы интерфейс не зависал при нагрузке, и сборкой в один исполняемый файл.',
    highlights: [
      'Асинхронная обработка файлов с живым индикатором прогресса и отменой',
      'Сохранение пользовательских пресетов и поддержка горячих клавиш',
      'Портативная сборка без сложной установки и лишних зависимостей',
    ],
    replaceHint:
      'Замените объект WIN-01 в src/data/projects.ts и превью /images/slot-windows-01.svg (или подключите свой .webp/.png скриншот).',
  },
  {
    id: 'windows-02',
    slotCode: 'WIN-02',
    platform: 'windows',
    isTemplate: true,
    title: 'Десктопное рабочее место с локальной базой',
    year: '2025',
    releaseFormat: 'Windows · MSIX / Installer',
    summary:
      'Заготовка под прикладную программу для Windows: учёт записей, быстрый поиск по таблице, экспорт отчётов и работа без подключения к сети.',
    stack: ['C#', '.NET 8', 'WPF / WinUI', 'SQLite'],
    image: '/images/slot-windows-02.svg',
    imageAlt: 'Студийное превью слота WIN-02 — рабочая станция Windows с табличным приложением и локальной базой',
    problem:
      'Место для описания реальной прикладной программы: кто работает с системой ежедневно, какие отчёты формируются и какие требования к скорости.',
    solution:
      'Нативный интерфейс в стиле Windows 11, локальная база SQLite с быстрыми индексами, резервное копирование и экспорт данных в CSV/XLSX.',
    highlights: [
      'Мгновенная фильтрация и поиск по тысячам локальных записей',
      'Встроенный экспорт таблиц и автоматическое резервное копирование',
      'Чёткая поддержка высокого DPI и системной темы Windows',
    ],
    replaceHint:
      'Замените объект WIN-02 в src/data/projects.ts и превью /images/slot-windows-02.svg (или подключите свой .webp/.png скриншот).',
  },
];

export function getPlatformCount(platform: PlatformKey): number {
  return PROJECTS.filter((project) => project.platform === platform).length;
}
