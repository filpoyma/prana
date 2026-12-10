#!/usr/bin/env bash
# Ubuntu 24.04 — nginx для статики prana-org.pro
#
# На сервере, из клона репозитория:
#   sudo bash deploy/setup-prana-org.sh
#
# Статика — корень репозитория (index.html).
# Или явно указать каталог:
#   sudo bash deploy/setup-prana-org.sh /var/tmp/site
#
# HTTPS (DNS A-запись уже смотрит на этот сервер):
#   sudo CERTBOT_EMAIL=you@example.com bash deploy/setup-prana-org.sh

set -euo pipefail

DOMAIN="prana-org.pro"
WEB_ROOT="/var/www/prana-org"
SITE_NAME="${DOMAIN}"
SITE_AVAILABLE="/etc/nginx/sites-available/${SITE_NAME}"
SITE_ENABLED="/etc/nginx/sites-enabled/${SITE_NAME}"

if [[ "${EUID}" -ne 0 ]]; then
  echo "Нужен root: sudo bash $0 [каталог-со-статикой]"
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SRC="${1:-}"

if [[ -z "${SRC}" ]]; then
  if [[ -f "${SCRIPT_DIR}/../index.html" ]]; then
    SRC="$(cd "${SCRIPT_DIR}/.." && pwd)"
  elif [[ -d "${SCRIPT_DIR}/../mvp" ]]; then
    SRC="$(cd "${SCRIPT_DIR}/../mvp" && pwd)"
  elif [[ -d "${SCRIPT_DIR}/mvp" ]]; then
    SRC="$(cd "${SCRIPT_DIR}/mvp" && pwd)"
  fi
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y nginx rsync

install -d -o www-data -g www-data -m 755 "${WEB_ROOT}"

if [[ -n "${SRC}" && -d "${SRC}" ]]; then
  if [[ ! -f "${SRC}/index.html" ]]; then
    echo "В ${SRC} нет index.html"
    exit 1
  fi
  find "${SRC}" -mindepth 1 -maxdepth 1 \
    ! -name '.DS_Store' \
    ! -name '.git' \
    ! -name '.github' \
    ! -name 'deploy' \
    -exec cp -a {} "${WEB_ROOT}/" \;
  chown -R www-data:www-data "${WEB_ROOT}"
  find "${WEB_ROOT}" -type d -exec chmod 755 {} \;
  find "${WEB_ROOT}" -type f -exec chmod 644 {} \;
  echo "Статика скопирована: ${SRC} -> ${WEB_ROOT}"
else
  echo "Каталог со статикой не найден. Nginx настроен на ${WEB_ROOT}, файлы положи туда сам."
fi

cat > "${SITE_AVAILABLE}" <<EOF
server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};

    root ${WEB_ROOT};
    index index.html;

    charset utf-8;

    location ^~ /.well-known/acme-challenge/ {
        allow all;
    }

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    location ~* \.(?:css|js|mjs|jpg|jpeg|gif|png|svg|ico|webp|avif|woff2?|ttf|eot|map)$ {
        expires 7d;
        add_header Cache-Control "public";
        try_files \$uri =404;
    }

    add_header X-Content-Type-Options nosniff always;
    add_header Referrer-Policy no-referrer always;

    gzip on;
    gzip_vary on;
    gzip_min_length 256;
    gzip_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;
}
EOF

ln -sfn "${SITE_AVAILABLE}" "${SITE_ENABLED}"

nginx -t
systemctl enable nginx
systemctl reload nginx

install -o root -g root -m 755 "${SCRIPT_DIR}/update-static.sh" /usr/local/sbin/prana-update-static

DEPLOY_USER="${SUDO_USER:-}"
if [[ -n "${DEPLOY_USER}" && "${DEPLOY_USER}" != "root" ]]; then
  SUDOERS_FILE="/etc/sudoers.d/prana-deploy"
  printf '%s\n' "${DEPLOY_USER} ALL=(root) NOPASSWD: /usr/local/sbin/prana-update-static" > "${SUDOERS_FILE}"
  chmod 440 "${SUDOERS_FILE}"
  visudo -cf "${SUDOERS_FILE}"
  echo "Автодеплой: sudo -n /usr/local/sbin/prana-update-static"
fi

echo "Сайт: http://${DOMAIN}/  root ${WEB_ROOT}"

if [[ -n "${CERTBOT_EMAIL:-}" ]]; then
  apt-get install -y certbot python3-certbot-nginx
  certbot --nginx --non-interactive --agree-tos --redirect \
    -m "${CERTBOT_EMAIL}" \
    -d "${DOMAIN}"
  echo "HTTPS: https://${DOMAIN}/"
else
  echo "HTTPS, когда A-запись домена уже на этот сервер:"
  echo "  sudo apt-get install -y certbot python3-certbot-nginx"
  echo "  sudo certbot --nginx -d ${DOMAIN}"
fi
