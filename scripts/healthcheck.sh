#!/usr/bin/env bash
set -euo pipefail

container=marketing-hub-ia
base=http://127.0.0.1:3000

die() {
    echo "$*" >&2
    exit 1
}

http_get() {
    curl --noproxy '*' --fail --silent --show-error --max-time 5 "$base$1"
}

status=$(docker inspect -f '{{.State.Health.Status}}' "$container")
[[ "$status" == healthy ]] || die "Status Docker: $status."
[[ "$(docker port "$container")" == '8080/tcp -> 127.0.0.1:3000' ]] ||
    die "Binding diferente de 127.0.0.1:3000."
[[ "$(http_get /health)" == ok ]] || die "Resposta inesperada em /health."
index=$(http_get /)
[[ -n "$index" ]] || die "A página inicial está vazia."
for route in /calendario /empresas/nova; do
    response=$(http_get "$route")
    [[ "$response" == "$index" ]] || die "O fallback da SPA falhou em $route."
done
echo "Container saudável, binding local e fallback SPA verificados."
