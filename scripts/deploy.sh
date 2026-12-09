#!/usr/bin/env bash
set -euo pipefail

project=marketing-hub-ia
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

action=${1:-}
case "$action:$#" in
    install:2|update:2|rollback:1) ;;
    *) echo "Uso: $0 {install COMMIT_OU_TAG|update COMMIT_OU_TAG|rollback}" >&2; exit 2 ;;
esac

die() {
    echo "$*" >&2
    exit 1
}

compose_release() {
    local release=$1
    shift
    MARKETING_HUB_RELEASE="$release" docker compose -p "$project" -f compose.yaml "$@"
}

state_dir="$(git rev-parse --absolute-git-dir)/vps-deploy"
mkdir -p -- "$state_dir"
exec 9>"$state_dir/lock"
flock -n 9 || die "Já existe uma operação de implantação em andamento."
docker info >/dev/null
docker compose version >/dev/null

current=
existing=$(docker container ls -a --format '{{.Names}}' --filter "name=^${project}$")
if [[ "$existing" == "$project" ]]; then
    owner=$(docker inspect -f '{{index .Config.Labels "com.docker.compose.project"}}/{{index .Config.Labels "com.docker.compose.service"}}' "$project")
    [[ "$owner" == "$project/web" ]] || die "O nome $project pertence a outro container."
    image=$(docker inspect -f '{{.Config.Image}}' "$project")
    current=${image#"$project:"}
    [[ "$image" == "$project:$current" && "$current" =~ ^[0-9a-f]{40}$ ]] ||
        die "A imagem ativa está fora do padrão de versões do projeto."
    active_id=$(docker inspect -f '{{.Image}}' "$project")
    [[ "$(docker image inspect -f '{{.Id}}' "$image")" == "$active_id" ]] ||
        die "A tag da imagem ativa foi alterada. Restaure a tag original antes de continuar."
fi

case "$action" in
    install) [[ -z "$current" ]] || die "Já existe uma instalação. Execute scripts/update.sh." ;;
    update|rollback) [[ -n "$current" ]] || die "Instalação ausente. Execute scripts/deploy.sh install." ;;
esac

listeners=$(ss -H -ltn 'sport = :3000')
if [[ -n "$listeners" ]]; then
    [[ -n "$current" ]] || die "A porta TCP 3000 está ocupada."
    published=$(docker port "$project" 8080/tcp 2>/dev/null) ||
        die "A porta TCP 3000 está ocupada e o container não a publica."
    [[ "$published" == "127.0.0.1:3000" ]] || die "O binding atual diverge de 127.0.0.1:3000."
fi

if [[ "$action" == rollback ]]; then
    [[ -s "$state_dir/previous" ]] || die "Nenhuma versão anterior registrada."
    read -r release previous_id < "$state_dir/previous"
    [[ "$release" =~ ^[0-9a-f]{40}$ ]] || die "Registro de rollback inválido."
    [[ "$(docker image inspect -f '{{.Id}}' "$project:$release")" == "$previous_id" ]] ||
        die "A imagem anterior está ausente ou a tag foi alterada."
else
    revision=$2
    if [[ "$revision" =~ ^[0-9a-f]{40}$ ]]; then
        ref=$revision
    else
        ref=refs/tags/$revision
        git check-ref-format "$ref" || die "Informe um SHA completo ou uma tag válida."
    fi
    release=$(git rev-parse --verify --end-of-options "$ref^{commit}") ||
        die "Commit ou tag indisponível no clone."
    if ! docker image inspect "$project:$release" >/dev/null 2>&1; then
        build_dir=$(mktemp -d)
        trap 'rm -rf -- "$build_dir"' EXIT
        git archive "$release" | tar -x -C "$build_dir"
        docker build --label "org.opencontainers.image.revision=$release" -t "$project:$release" "$build_dir"
    fi
fi

[[ "$(docker image inspect -f '{{index .Config.Labels "org.opencontainers.image.revision"}}' "$project:$release")" == "$release" ]] ||
    die "A tag selecionada não corresponde ao commit."

start_release() {
    compose_release "$1" up -d --no-build --pull never --wait --wait-timeout 75 &&
        bash scripts/healthcheck.sh
}

if ! start_release "$release"; then
    docker logs --tail 30 "$project" >&2 || true
    if [[ -n "$current" ]]; then
        start_release "$current" || die "Falha na restauração automática da versão $current."
        die "A versão $release falhou. Versão $current restaurada."
    fi
    compose_release "$release" rm --stop --force web
    die "A instalação de $release falhou."
fi

if [[ -n "$current" && "$current" != "$release" ]]; then
    printf '%s %s\n' "$current" "$active_id" > "$state_dir/previous.new"
    mv -f -- "$state_dir/previous.new" "$state_dir/previous"
fi
echo "Versão ativa: $release"
