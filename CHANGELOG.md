# Decision log — Character Catalog (Task 2)

## 2026-12-21 — Setup routing module and Playwright E2E

- **Did:** Создана рабочая ветка `routing_bobbbba` от ветки модуля `routing`, установлены зависимости через `pnpm install`, проверены `pnpm test` и `pnpm build`. Для запуска E2E установлены браузеры Playwright (`chromium` и `chromium-headless-shell`).
- **Options considered:**
  1. Использовать системный Chrome вместо скачивания браузеров Playwright.
  2. Ограничиться командой `pnpm exec playwright install` или явно доустановить `chromium-headless-shell`.
     Критерии: воспроизводимость локально и в CI, совместимость с текущей версией Playwright, требования `.github/workflows` и `playwright.config.ts`.
- **Decision & justification:** Скачал браузеры через `pnpm exec playwright install chromium chromium-headless-shell`, потому что Playwright ищет собственные сборки в кэше `ms-playwright`, а начиная с новых версий headless-режим использует отдельный `chromium-headless-shell`, которого не хватало для `pnpm e2e`.
- **Concepts explained:** Разница между npm-пакетом Playwright и бинарниками браузеров; причина ошибки `Executable doesn't exist`; зачем нужен `chromium-headless-shell` в headless-режиме; как `pnpm e2e` поднимает `vite preview` на порту 4173 и запускает тесты.
- **TODO:** Установить `react-router`, настроить `BrowserRouter` с `basename={import.meta.env.BASE_URL}` и создать `Layout` с навигацией и `<Outlet />`.

## 2026-12-21 — React Router declarative setup, nested Layout, About and 404 pages

- **Did:** Установил `react-router`, подключил `BrowserRouter` с `basename={import.meta.env.BASE_URL}` в `main.tsx`, настроил маршруты `Routes`/`Route` с вложенным `Layout` через `<Outlet />`, создал страницы `CatalogPage`, `AboutPage` и `NotFoundPage`.
- **Options considered:**
  1. Роутер: React Router (Declarative mode vs Data mode) или TanStack Router.
  2. URL-схема: query-параметры (`/?page=2&search=rick&details=1`) или path-параметры (`/page/2/details/1`).
  3. Структура E2E: page-object helpers (`e2e/helpers/`) или inline-селекторы в каждом spec-файле.

  Критерии: простота юнит-тестирования маршрутизации, синхронизация состояния UI с URL, переиспользуемость E2E-сценариев и минимум boilerplate.

- **Decision & justification:** Выбрал React Router в Declarative mode, потому что его проще тестировать через `MemoryRouter` с `initialEntries` без создания полноценного data-router; для URL выбрал query-параметры (`?page=2&search=rick&details=1`), так как `useSearchParams` даёт единый источник правды и позволяет легко сбрасывать страницу на 1 при поиске; для E2E выбрал page-object helpers в `e2e/helpers/`, чтобы переиспользовать селекторы и действия между сценариями.
- **Concepts explained:** Разница между Declarative и Data mode в React Router v7; как `MemoryRouter` изолирует тесты от браузерной истории; зачем `BrowserRouter` выносится в `main.tsx`, чтобы `App` оставался тестируемым; как `basename` работает при деплое в подкаталог GitHub Pages.
- **TODO:** Реализовать загрузку списка персонажей с Rick & Morty API, синхронизацию `page` и `search` через `useSearchParams` и master-detail через `<Outlet />`.

## 2026-12-23 — Character catalog UI, URL pagination/search, master-detail and card styling

- **Did:** Настроен `BrowserRouter` с `basename={import.meta.env.BASE_URL}` в `main.tsx` (контейнер ищется через `document.querySelector('#root')`). Созданы `Layout` с навигацией и `<Outlet />`, `CatalogPage` со списком персонажей, поиском, пагинацией и вложенным `<Outlet />` для деталей, `CharacterDetails` (загрузка по `id` с `AbortController`), `AboutPage` и `NotFoundPage`. Добавлены API-клиент `rickAndMortyApi.ts` и MSW-хендлеры для списка и деталей. Сделана вёрстка каталога в виде сетки карточек с реальными изображениями персонажей (`CatalogPage.css`), пагинация вынесена над списком, поиск — сверху. Исправлены замечания линтера: `react(set-state-in-effect)` (через `key`-перемонтирование `CharacterListContent` и неконтролируемый `SearchForm`), `max-lines-per-function` (вынос `CharacterList`, `Pagination`, `SearchForm`), `jsx-a11y(prefer-tag-over-role)` (тег `<search>`), `unicorn(prefer-query-selector)`.
- **Options considered:**
  1. Детали через query-параметр `?details=id` vs вложенный path-маршрут `/character/:id?page=...&search=...`.
  2. Хранение `page`/`search` в `useState` vs синхронизация с URL через `useSearchParams`.
  3. Контролируемый инпут поиска с `useEffect`-синхронизацией vs неконтролируемый инпут с `key={search}` и `FormData`.
  4. Сброс состояния загрузки в `useEffect` через `setIsLoading(true)` vs перемонтирование компонента списка по `key={`${page}:${search}`}`.
  5. Стилизация через UI-библиотеку vs собственный CSS.

  Критерии: выполнение требований ТЗ (URL-driven state, route param + `Outlet`), чистота прохождения `pnpm lint` без отключения правил, отсутствие штрафов (никаких UI-библиотек, `any`, `ts-ignore`, навигации в обход роутера).

- **Decision & justification:** Выбрал вложенный маршрут `/character/:id` для деталей и `useSearchParams` для `page`/`search`, так как Feature 4 требует route param и рендер через `<Outlet />`, а Feature 3/5 — постоянное соответствие UI и URL. Для поиска использовал неконтролируемый инпут с `key={search}`, а список перемонтирую по `key={`${page}:${search}`}` — это убирает синхронный `setState` в `useEffect` и проходит правило `react(set-state-in-effect)`. Для карточек написал собственный CSS без библиотек, чтобы избежать штрафа `-100`.
- **Concepts explained:** Вложенные (pathless) маршруты и `<Outlet />` для master-detail; `useSearchParams` и `<Navigate replace>` для синхронизации и гарантии `?page=1`; `AbortController` и проверка `signal.aborted` для отмены устаревших запросов; почему `key` на компоненте — декларативная альтернатива сбросу состояния в `useEffect`; разница между неконтролируемым (`defaultValue` + `FormData`) и контролируемым инпутом; семантический тег `<search>` vs `role="search"`.
- **TODO:** Обновить и расширить unit-тесты (Vitest + RTL + MSW) на пагинацию, поиск, master-detail, About и 404; проверить `pnpm coverage`; написать Playwright E2E-тесты в `e2e/`; обновить `README`/PR и задеплоить с SPA fallback (`404.html`).

## 2026-12-23 — GitHub Pages deployment and SPA fallback

- **Did:** Настроен `base` в `vite.config.ts` через функцию `defineConfig(({ command }) => ...)`: `'/rs-react-update/'` для `build` и `'/'` для dev. Добавлен файл `public/404.html` (копия `index.html`) для SPA fallback на GitHub Pages. Проверено, что `BrowserRouter` использует `basename={import.meta.env.BASE_URL}`.
- **Options considered:**
  1. Настройка `base` через `process.env.NODE_ENV` vs через колбэк Vite `({ command })` vs жёстко заданный `base`.
  2. SPA fallback через `public/404.html` vs переход на `HashRouter`.
  3. Деплой через штатный GitHub Actions workflow шаблона vs ручной деплой через пакет `gh-pages`.

  Критерии: работа прямых ссылок и перезагрузки вложенных маршрутов (`/character/:id`, `/about`), отсутствие ошибок TypeScript в `vite.config.ts` без установки `@types/node`, чистота URL без `#`.

- **Decision & justification:** Выбрал динамический `base` через `command` в `vite.config.ts`, потому что это избавляет от ошибки `Cannot find name 'process'` и сохраняет dev-сервер на корне `/`. Для SPA-маршрутизации оставил `BrowserRouter` и добавил `404.html`, а не `HashRouter`, чтобы сохранить чистые URL и требование маршрутизации с параметрами. Деплой — через GitHub Pages с SPA fallback.
- **Concepts explained:** Зачем `base` в Vite должен совпадать с `basename` в `BrowserRouter` при деплое в подкаталог; как GitHub Pages обрабатывает прямые заходы на вложенные URL и зачем нужен `404.html`; разница между `BrowserRouter` (нужен серверный fallback) и `HashRouter` (fallback не нужен, но URL с `#`); разница между `process.env.NODE_ENV` и Vite `command`.
- **TODO:** Проверить работу задеплоенного сайта на прямых ссылках (`/?page=1`, `/about`, `/character/1`); дописать unit-тесты (RTL + MSW) и Playwright E2E; добавить ссылку на деплой в PR.

## 2026-12-24 — Fix missing deploy script

- **Did:** При запуске `pnpm run deploy` получена ошибка `ERR_PNPM_NO_SCRIPT: Missing script: deploy`. Причина — в `package.json` отсутствует скрипт `deploy`. Добавлены скрипты `"predeploy": "pnpm build"` и `"deploy": "gh-pages -d dist"` (установлен пакет `gh-pages` как dev-зависимость). Также проверено наличие штатного GitHub Actions workflow для ветки `routing`.
- **Options considered:**
  1. Добавить скрипт `deploy` в `package.json` для локального деплоя через `gh-pages`.
  2. Полагаться исключительно на автоматический деплой через GitHub Actions, не добавляя локальный скрипт.
- **Decision & justification:** Добавил скрипт `deploy` для возможности локального деплоя, но основным способом публикации остаётся штатный GitHub Actions workflow, который автоматически собирает и публикует проект при пуше в ветку `routing_bobbbba`.
- **Concepts explained:** Почему `pnpm run deploy` требует наличия скрипта в `package.json`; как работает `gh-pages` и зачем нужен `predeploy`; как настроить `base` в `vite.config.ts` и `basename` в `BrowserRouter` для корректной работы вложенных маршрутов на GitHub Pages.
- **TODO:** Запушить изменения и проверить успешность GitHub Actions workflow; убедиться, что прямые ссылки на вложенные маршруты не дают 404.

## 2026-12-24 — Exclude SPA fallback from Oxfmt and fix CI deploy

- **Did:** Исключил `src/public/404.html` и `public/404.html` из форматирования Oxfmt через `ignorePatterns` в `.oxfmtrc.json`. Переместил `404.html` в `public/`, чтобы Vite копировал его в `dist` как SPA-fallback.
- **Options considered:**
  1. Добавить `404.html` в `ignorePatterns` в `.oxfmtrc.json`.
  2. Добавить `404.html` в `.prettierignore`.
  3. Отформатировать `404.html` вручную и не исключать его.
- **Decision & justification:** Выбрал `ignorePatterns` в `.oxfmtrc.json`, так как это рекомендуемый способ для Oxfmt; файл `404.html` является служебным SPA-fallback и не должен проверяться форматтером. Перемещение в `public/` гарантирует корректное копирование в `dist`.
- **Concepts explained:** Почему `oxfmt --check .` падает в CI; как работает `ignorePatterns` и почему `.oxfmtignore` не используется; зачем `404.html` должен лежать в `public/`.
- **TODO:** Убедиться, что workflow `Deploy course modules to Pages` проходит после пуша и сайт обновляется.

## 2026-12-24 — Unit tests and coverage thresholds

- **Did:** Написаны unit-тесты (Vitest + RTL + MSW) для `rickAndMortyApi` (список, 404, ошибка 500, детали), `SearchForm` (обрезка пробелов, пустой ввод), `CharacterDetails` (загрузка, отображение, ошибка 404, ссылка Close с сохранением `page`/`search`) и `App` (редирект `?page=1`, About, 404, пагинация Prev/Next, поиск со сбросом на 1, пустое состояние, master-detail). В `coverage.exclude` добавлены `src/mocks/**`, чтобы моки не влияли на метрики. Покрытие: statements 90.65%, branches 75.86%, functions 96.55%, lines 93.4%.
- **Options considered:** Тестировать только роутинг smoke-тестами vs покрыть API-клиент, формы, детали и пользовательские сценарии каталога; включать ли `src/mocks/**` в coverage.
- **Decision & justification:** Покрыл ключевые пользовательские сценарии и API-клиент, а моки исключил из coverage, потому что это тестовая инфраструктура. Это даёт выполнение порогов из `vite.config.ts` без снижения требований.
- **Concepts explained:** Как MSW перехватывает запросы в `vitest.setup.ts`; почему `server.use(...)` переопределяет handler для конкретного теста; как `findBy*` ждёт асинхронную загрузку; почему `src/mocks/**` стоит исключать из coverage.
- **TODO:** Добавить Playwright E2E-сценарии (Feature 9) в `e2e/`: пагинация, поиск, master-detail (открытие/закрытие), 404; прогнать `pnpm e2e`; запушить и убедиться, что CI и деплой на GitHub Pages прошли.

## 2026-12-24 — Split CharacterDetails into card subcomponent

- **Did:** Вынес презентационную разметку карточки деталей в `CharacterDetailsCard`, чтобы убрать предупреждение `max-lines-per-function` в `CharacterDetails` (67 строк > 50).
- **Options considered:** Оставить всё в одном компоненте с подавлением правила vs вынести подкомпонент.
- **Decision & justification:** Вынес `CharacterDetailsCard`, так как это уменьшает размер `CharacterDetails` ниже лимита 50 строк, сохраняет читаемость и не требует отключения `oxlint`.
- **Concepts explained:** Зачем разделять логику загрузки и презентационную разметку; как `max-lines-per-function` подталкивает к декомпозиции компонентов.
- **TODO:** Написать Playwright E2E-тесты и проверить деплой на GitHub Pages.

## 2026-12-24 — Playwright E2E tests with page-object helpers

- **Did:** Добавлены E2E-тесты Playwright в `e2e/`: пагинация (`catalog-pagination.spec.ts`), поиск со сбросом на 1 (`catalog-search.spec.ts`), открытие и закрытие панели деталей (`catalog-details.spec.ts`), страница 404 (`not-found.spec.ts`). Вынесены хелперы: page object `CatalogPage` (`e2e/helpers/catalog.page.ts`) с `APP_BASE`, соответствующим production `base`, и мок API/картинок через `page.route` (`e2e/helpers/mockApi.ts`). Настроен запуск против собранного приложения (`pnpm build && vite preview --port 4173`) в headless Chromium.
- **Options considered:**
  1. Inline-селекторы в каждом spec-файле vs page-object helpers в `e2e/helpers/`.
  2. Запросы к реальному Rick & Morty API vs детерминированный мок через `page.route`.
  3. Оставить стартовый `e2e/example.spec.ts` vs заменить на E2E-сценарии каталога.
- **Decision & justification:** Выбрал page-object helpers в `e2e/helpers/`, чтобы переиспользовать селекторы и навигацию с учётом production `base`. Для стабильности headless-прогона в CI замокал API и изображения через `page.route` — тесты не зависят от доступности внешнего API и сетевых задержек. `APP_BASE` выровнен с `base` в `vite.config.ts` (`/rs-react-update`).
- **Concepts explained:** Как `webServer` в `playwright.config.ts` поднимает `vite preview` перед E2E; как `page.route` перехватывает fetch и запросы картинок; почему важно совпадение `base` в Vite и базового пути в E2E при деплое в подкаталог; зачем нужен page object при изменении вёрстки.
- **TODO:** Запушить ветку `routing_bobbbba`, проверить прохождение GitHub Actions (format, lint, coverage, build, deploy), убедиться, что задеплоенный сайт открывается по правильному пути и прямые ссылки работают, добавить ссылку на деплой в описание PR.
