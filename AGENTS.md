# Календарь звонков

- `backend/` — API на Fastify. `frontend/` — React и Vite. При локальном запуске Vite проксирует `/api` в Fastify.
- Контракт API хранится в `backend/tsp/`. После правок запусти `npm run generate` и включи результат из `backend/openapi/` и `packages/api/src/` в коммит. Правки вноси в исходный контракт и настройки генерации.

## Команды

- Установка окружения и зависимостей описана в [README.md](README.md#установка).
- Запуск в отдельных терминалах — `npm run dev:backend` и `npm run dev:frontend`.
- Линтер — `npm run lint`. Тесты — `npm test`. Сборка фронтенда — `npm run build`.
- Полный прогон локально и в GitHub Actions — `mise run check`.

## Правила

- Сообщения коммитов оформляй по Conventional Commits, например `feat: add booking calendar` или `fix: reject overlapping bookings`.
- Сохраняй `.github/workflows/hexlet-check.yml` в исходном виде. Проверки проекта настраивай в `.github/workflows/check.yml`.
