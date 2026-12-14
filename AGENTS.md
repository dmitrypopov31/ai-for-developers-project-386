# Календарь звонков

- `backend/` — API на Fastify. `frontend/` — React и Vite. При локальном запуске Vite проксирует `/api` в Fastify.
- Контракт API хранится в `backend/tsp/`. После правок запусти `mise run generate` и включи результат из `backend/openapi/` и `packages/api/src/` в коммит. Правки вноси в исходный контракт и настройки генерации.

## Команды

- Установка окружения и зависимостей описана в [README.md](README.md#установка).
- Запуск в отдельных терминалах — `mise exec -- npm run dev:backend` и `mise exec -- npm run dev:frontend`.
- Линтер — `mise run lint`. Тесты — `mise run test`. Сборка фронтенда — `mise exec -- npm run build`.
- Полный прогон локально и в GitHub Actions — `mise run check`.

## Правила

- Сообщения коммитов оформляй по Conventional Commits, например `feat: add booking calendar` или `fix: reject overlapping bookings`.
- Сохраняй `.github/workflows/hexlet-check.yml` в исходном виде. Проверки проекта настраивай в `.github/workflows/check.yml`.
