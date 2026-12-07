# Structural Blueprint & Asset Inventory — RAMoff Portfolio

## 1. Архитектура страницы (Single-Page Multi-Platform Showcase)
Единая главная страница `src/pages/index.astro` с чётким разделением на статический HTML (Astro) и один изолированный интерактивный React-остров (`PortfolioCatalog.tsx`), а также лёгкий остров/скрипт для копирования контактов и синхронизации фильтра из Hero и секции Платформ (через CustomEvent `portfolio:set-platform` + URL query `?platform=web|android|windows`).

## 2. Посекционная спецификация и адаптив

### Header (`<header>`, sticky top)
- **Структура:** Высота `68px`, фон `rgba(245, 246, 248, 0.88)` с `backdrop-filter: blur(12px)`, нижняя линия `1px solid var(--border-grid)`.
- **1440px:** Слева логотип `RAMoff` (с минималистичным геометрическим SVG-знаком 18×18px в стиле швейцарской сетки), по центру 4 ссылки, справа кнопка `Связаться`.
- **768px:** Аналогично десктопу с компактными отступами между пунктами (`gap: 20px`).
- **390px:** Слева `RAMoff`, справа кнопка меню `44×44px` (`aria-expanded`), раскрывающая полноширинную панель навигации с крупными строками (`min-height: 48px`) и кнопкой `Связаться`.

### Section 1: Hero (1 экран, Equal Edges)
- **Сетка (1440px):** 12 колонок, вертикальное выравнивание по центру, `min-height: calc(100svh - 68px)` (но не выше `820px`, чтобы не было пустой дыры на ультрашироких экранах).
  - **Левая часть (7 колонок):** Спокойная статус-строка с зелёной точкой `8px` → `H1` → подзаголовок (`max-w-[54ch]`) → ряд из 2 кнопок (`Смотреть проекты`, `Написать мне`).
  - **Правая часть (5 колонок):** Архитектурная карточка `#FFFFFF` (`border: 1px solid #DFE3EA`, `radius: 12px`) со списком из 3 интерактивных строк платформ (**Веб-сайты**, **Android**, **Windows**). Каждая строка — полноценная `<button>` (`min-height: 76px`), показывает цветовой индикатор платформы, название, короткое описание и моноширинный формат + счётчик слотов. Клик по строке плавно скроллит к `#projects` и активирует фильтр выбранной платформы!
- **768px:** 1 колонка, текстовый блок сверху, компактная 3-колоночная сетка переключателя платформ снизу.
- **390px:** 1 колонка, кнопки CTA на всю ширину (`w-full`, `min-height: 48px`), переключатель платформ — вертикальный стек 3 строк.

### Section 2: Галерея проектов (`#projects` — React Island `PortfolioCatalog.tsx`)
- **Верхняя панель управления (Toolbar):**
  - Слева: Сегментированный переключатель платформ (`Все 6`, `Веб-сайты 2`, `Android 2`, `Windows 2`) — `role="tablist"` или группа `aria-pressed` кнопок (`min-height: 44px`). Активная вкладка выделяется заливкой `#0E1116` и белым текстом.
  - Справа: Поле поиска (`min-height: 44px`, кнопка очистки `×`) + переключатель вида `Сетка` / `Список` (`min-height: 44px`).
  - Под панелью: тонкая строка статуса `Показано: N из 6` (`aria-live="polite"`).
- **Режим «Сетка» (1440px) — Асимметричный галерейный ритм:**
  - 12-колоночная сетка с чередованием пар:
    - Нечётный ряд (`index % 4 === 0` и `1`): `col-span-7` + `col-span-5`
    - Чётный ряд (`index % 4 === 2` и `3`): `col-span-5` + `col-span-7`
    - При фильтрации на 2 элемента: `col-span-6` + `col-span-6` (сбалансированная пара).
  - Внутри карточки:
    1. Чистый медиа-фрейм `aspect-[16/10]` (фон `#12161F`, `<img loading="lazy" width="1280" height="720" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.025]" />`). Без текста поверх картинки!
    2. Тело карточки (`p-6`):
       - Мета-строка: моноширинный код слота (`WEB-01`) + цветной пилл платформы (`Веб-сайты` / `Android` / `Windows`) + нейтральный бейдж `Заготовка` справа.
       - Заголовок `H3` (`Golos Text`, `600`).
       - Краткое описание (2–3 строки).
       - Нижняя строка (разделена `1px` линией сверху): чипы стека (до 4 штук) слева + текстовое действие `Открыть кейс` справа.
- **Режим «Список» (1440px):**
  - Единая карточка-контейнер `#FFFFFF` с `1px` разделителями между строками. Каждая строка: миниатюра `120×75px` (`radius: 6px`), код + платформа, название + описание, стек, кнопка `Открыть`.
- **768px:** Режим «Сетка» переходит в равную 2-колоночную сетку (`grid-cols-2`). Панель фильтров переносится в 2 аккуратных ряда (табы сверху, поиск + вид снизу).
- **390px:** 1 колонка (`grid-cols-1`), табы фильтра переносятся аккуратно (`flex-wrap`, без горизонтального скролла страницы), превью `aspect-video`, все кликабельные элементы `>= 44px`.

### Interactive Overlay: Шторка проекта (`ProjectDrawer.tsx`)
- **Поведение:** Открывается по клику на любую карточку. Блокирует скролл `body`, переводит фокус внутрь, закрывается по `Escape`, клику на оверлей или кнопку `Закрыть`.
- **1440px / 768px:** Правая выдвижная панель `max-w-[680px] w-full h-full`, фон `#FFFFFF`, внутренняя прокрутка.
- **390px:** Полноэкранный лист с фиксированной верхней шапкой (`WEB-01` + кнопка `Закрыть 44×44px`).
- **Контент внутри:**
  1. Шапка: код слота, бейдж платформы, маркер `Заготовка`, кнопка закрытия.
  2. Чистое превью `aspect-video` (`radius: 8px`).
  3. `H2` название + краткое описание + формат релиза и год.
  4. Двухблочная структура: `Задача` и `Инженерное решение`.
  5. Список `Что реализовано` (3 чётких пункта с аккуратным квадратным маркером).
  6. Стек технологий (чипы).
  7. Информационный блок для заготовки (`isTemplate`) с кнопкой `Как вставить свой проект` (закрывает шторку и ведёт к `#template-guide`) или активные ссылки `Открыть проект` / `Репозиторий` для реальных кейсов.
  8. Нижняя панель навигации: `Предыдущий слот` / `Следующий слот` (циклично по текущему отфильтрованному списку).

### Section 3: Три среды разработки (`#platforms`)
- **Композиция (отличная от карточек!):** Горизонтальный архитектурный реестр из 3 широких строк на светлом фоне, разделённых линиями `1px solid var(--border-grid)`.
- **1440px:** Каждая строка — 12 колонок:
  - Колонки 1–3: Цветовой маркер `10×10px` + крупное название платформы (`H3`, `24px`) + формат выпуска (`mono`).
  - Колонки 4–8: Описание инженерного фокуса и список ключевых технологий.
  - Колонки 9–12 (выровнено вправо): Кнопка `Показать ...-слоты` (вызывает фильтрацию каталога и плавный скролл к `#projects`).
- **768px / 390px:** Стек внутри строки (название → описание и стек → кнопка), сохраняя чистые горизонтальные разделители.

### Section 4: Тёмная контрастная полоса «Готово к наполнению» (`#template-guide`)
- **Фон:** `#0E1116` (на всю ширину экрана), внутренний контейнер выровнен по общим краям `1280px`.
- **1440px:** 12 колонок:
  - Левые 5 колонок: Заголовок `H2`, пояснение, нумерованный список из 3 шагов (здесь нумерация `01 / 02 / 03` оправдана, потому что это реальная последовательность действий!).
  - Правые 7 колонок: Карточка кода (`#161B24`, рамка `1px solid #272E3D`, `radius: 12px`), верхняя полоска с именем файла `src/data/projects.ts` и кнопкой `Скопировать шаблон` (с мгновенным подтверждением и aria-live статусом), ниже — аккуратный `<pre><code>` с ручной подсветкой синтаксиса (без тяжёлых библиотек).
- **768px / 390px:** Стек в 1 колонку; код внутри `<pre>` имеет локальный `overflow-x: auto` (не ломает ширину страницы).

### Section 5: Контакты (`#contact`)
- **Композиция:** Спокойный асимметричный финал на светлом фоне:
  - **1440px:** Левые 6 колонок — `H2`, краткий текст и крупная кнопка `Скопировать почту` (`hello@ramoff.example`). Правые 6 колонок — 3 чёткие интерактивные строки каналов (`Почта`, `Telegram`, `GitHub`) в белом контейнере с `1px` разделителями.
  - **768px / 390px:** 1 колонка, кнопка на всю ширину на 390px.

### Footer (`<footer>`)
- Верхняя линия `1px solid var(--border-grid)`, компактный `padding-block: 36px`.
- 1440px: одна горизонтальная строка (3 зоны). 390px: вертикальный стек с отступом `20px`.

---

## 3. Интерактивные состояния и Edge Cases
1. **Синхронизация фильтра из разных секций:** Клик по платформе в Hero или в секции `#platforms` диспатчит событие и обновляет активную вкладку в `PortfolioCatalog`, сбрасывая поисковый запрос, если он скрывает выбранную платформу, и плавно скроллит к `#projects`.
2. **Копирование в буфер (Email и Code Snippet):** Работает через `navigator.clipboard.writeText` с fallback, меняет подпись кнопки на 2 секунды и выводит доступный toast (`role="status"`).
3. **Клавиатурная навигация:** Полный обход `Tab`, видимое кольцо фокуса `#0052FF`, `Escape` закрывает мобильное меню и `ProjectDrawer`, `ArrowLeft`/`ArrowRight` опционально переключают слоты при открытом drawer.
4. **Нулевой горизонтальный скролл:** Гарантировано `overflow-x: clip` на обёртках и `min-w-0` у всех flex/grid-детей на 390px и 320px.

---

## 4. Спецификация генерации изображений (`image-generator`)

Все 6 изображений генерируются в единой художественной системе: **Architectural Swiss Industrial Product Studio** — мягкий рассеянный дневной студийный свет слева сверху, спокойные матовые материалы (светлый архитектурный камень `#E8ECF2`, шлифованный алюминий, матовый графит `#141923`), чистые геометрические интерфейсы на экранах устройств без искажённого текста и без фиолетового/неонового свечения.

| # | Файл в `public/images/` | Соотношение | Слот | Детальный промпт / бриф |
|---|---|---|---|---|
| 1 | `slot-web-01.webp` | `16:9` | `WEB-01` | Architectural product studio composition: a frameless minimalist desktop browser interface hovering cleanly over a matte cool-alabaster stone surface (`#E8ECF2`). Inside the clean white web layout: a structured Swiss grid, crisp geometric layout blocks, a subtle monochrome architectural photo tile, and one surgical cobalt blue (`#0052FF`) focal highlight block. Soft diffused daylight from top-left casting a delicate realistic shadow. Ultra-sharp, minimal, no unreadable gibberish text, no neon, no purple. |
| 2 | `slot-web-02.webp` | `16:9` | `WEB-02` | Clean industrial studio photograph of an anodized matte-black minimalist laptop positioned at a refined 3/4 angle on a smooth pale cool-grey concrete desk. The crisp display shows a structured dark-graphite web application workspace (`#131720`) with clean modular analytics bars, minimal geometric table rows, and surgical cobalt blue (`#0052FF`) active indicators. Soft overcast architectural daylight, shallow natural depth, crisp edges, zero distorted text, zero purple glow. |
| 3 | `slot-android-01.webp` | `16:9` | `AND-01` | Editorial industrial product studio shot of two slim matte-graphite frameless Android smartphones arranged in balanced architectural elevation on a light cool-grey stone plinth (`#E6EAF0`). The screens display clean minimalist mobile app interfaces — one crisp daylight card layout and one dark-slate screen — featuring geometric progress rings, clean list blocks, and subtle emerald green (`#0D7A5F`) accent pills. Soft top-left studio lighting, razor-sharp reflections, no gibberish text, no neon. |
| 4 | `slot-android-02.webp` | `16:9` | `AND-02` | Minimalist studio product shot of a single flagship matte-black Android smartphone resting at a subtle architectural angle on brushed silver aluminum and cool light-grey slate. The screen displays a sleek monochrome geometric city street map interface with a crisp emerald green (`#0D7A5F`) route line, pin marker, and clean white bottom sheet card. Soft directional daylight, clean industrial aesthetic, ultra-crisp glass and aluminum textures, zero unreadable text. |
| 5 | `slot-windows-01.webp` | `16:9` | `WIN-01` | Architectural studio shot of a sleek ultra-thin matte-black desktop monitor on a minimalist brushed-steel desk against a clean pale cool-grey wall (`#ECEFF4`). The monitor displays a crisp native Windows-style dark-slate desktop utility window (`#161B24`) with a clean left sidebar, structured file-processing progress bars, and muted steel-blue (`#2B4C7E`) highlights. Soft diffused studio daylight, calm Swiss engineering aesthetic, no clutter, no garbled text, no purple. |
| 6 | `slot-windows-02.webp` | `16:9` | `WIN-02` | Close-up angled studio product shot of a precision brushed-aluminum desktop workstation monitor displaying a clean native Windows productivity workspace: structured crisp light-grey and carbon panels, neat tabular grid columns, minimal status bars, and muted steel-blue (`#2B4C7E`) selection accents. Calm cool daylight studio atmosphere, architectural precision, crisp glass finish, no gibberish text, no neon gradients. |