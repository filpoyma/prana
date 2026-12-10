# ПТО · Редактор карты процесса (`prana-org.pro`)

Интерактивный веб-прототип рабочего места ПТО («ИД Контроль») с редактором карты процессов, панелью инструментов на холсте, стикерами, прикреплением документов к карточкам и серверной синхронизацией.

## Структура проекта

- `index.html` — собранная страница приложения (деплоится в `/var/www/prana-org.pro/index.html`)
- `server.mjs` — легковесный API-сервер на встроенном Node.js 22 (без внешних `npm`-зависимостей):
  - `GET /api/health` — проверка состояния
  - `GET /api/state` / `PUT /api/state` — чтение и атомарное сохранение карты, связей, групп, стикеров и комментариев
  - `POST /api/files` / `GET /api/files/:id` / `DELETE /api/files/:id` — загрузка, открытие/скачивание и удаление документов карточек (до 20 МБ на файл)
- `build.mjs` — скрипт сборки `index.html` из `source/pto-prototype-2.html`
- `source/pto-prototype-2.html` — базовый исходный прототип
- `robots.txt` — запрет индексации (`Disallow: /`)

## Сборка и локальный запуск

```bash
# Пересобрать index.html после правок в build.mjs
node build.mjs

# Запустить API локально (для проверки эндпоинтов)
PORT=8796 DATA_DIR=./data node server.mjs
```

## Деплой на `prana-org.pro`

- Веб-корень: `/var/www/prana-org.pro/`
- Systemd-сервис API: `prana-org.service` (`127.0.0.1:8796`, проксируется Nginx по `/api/`)
- Конфиг Nginx: `/etc/nginx/sites-available/prana-org.pro`

```bash
scp -i ~/.ssh/id_ed25519 index.html server.mjs robots.txt root@79.137.202.16:/var/www/prana-org.pro/
ssh -i ~/.ssh/id_ed25519 root@79.137.202.16 'systemctl restart prana-org.service'
```
