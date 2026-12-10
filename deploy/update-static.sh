#!/usr/bin/env bash
# Копирует статику из клона в /var/www/prana-org.
# На сервер ставится как /usr/local/sbin/prana-update-static и запускается от root.
set -euo pipefail

REPO="/home/fabrikaflo/prana"
WEB_ROOT="/var/www/prana-org"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Нужен root: sudo /usr/local/sbin/prana-update-static"
  exit 1
fi

if [[ ! -f "${REPO}/index.html" ]]; then
  echo "В ${REPO} нет index.html, ${WEB_ROOT} не трогаю"
  exit 1
fi

if ! command -v rsync >/dev/null 2>&1; then
  export DEBIAN_FRONTEND=noninteractive
  apt-get update
  apt-get install -y rsync
fi

install -d -o www-data -g www-data -m 755 "${WEB_ROOT}"

rsync -a --delete \
  --exclude '.git/' \
  --exclude '.github/' \
  --exclude 'deploy/' \
  --exclude '.DS_Store' \
  "${REPO}/" "${WEB_ROOT}/"

chown -R www-data:www-data "${WEB_ROOT}"
find "${WEB_ROOT}" -type d -exec chmod 755 {} \;
find "${WEB_ROOT}" -type f -exec chmod 644 {} \;

echo "Статика обновлена: ${WEB_ROOT}"
