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
