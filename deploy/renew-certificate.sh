#!/usr/bin/env bash
set -euo pipefail
umask 077

cd "$(dirname "$0")/.."

if [[ $# -gt 1 || ( $# -eq 1 && $1 != --dry-run ) ]]; then
  printf 'Usage: %s [--dry-run]\n' "$0" >&2
  exit 2
fi

exec 9>deploy-data/deploy.lock
flock 9

docker run --rm \
  -v /etc/letsencrypt:/etc/letsencrypt \
  -v "$PWD/deploy-data/acme:/var/www/acme" \
  certbot/certbot renew --non-interactive --cert-name psyhoterapevt.pro "$@"

if [[ $# -eq 0 ]]; then
  compose=(docker compose --env-file .env.production --env-file deploy-data/image.env -f compose.prod.yaml)
  "${compose[@]}" exec -T nginx nginx -t
  "${compose[@]}" exec -T nginx nginx -s reload
fi
