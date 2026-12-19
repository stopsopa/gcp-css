#
# Runs playwright.sh inside the official playwright docker image (linux browsers).
#
# Purpose:
#   The same container and the same command locally and in github actions:
#     - locally:        "xx test-ci"
#     - github action:  job "test" in .github/workflows/pages.yml
#   so a red run in CI is reproduced on this machine with one command. Native controls look different
#   on every OS, that is fine: tests compare our control with the native one of the same browser, in the same run.
#
# Steps:
#   1. Server on the HOST: already answering -> use it, else start server.sh and stop it at the end (server-ensure.sh).
#      The container has no server of its own, it only has the browsers.
#   2. docker run mcr.microsoft.com/playwright:v<version>-noble
#      <version> is read from package.json (@playwright/test), so the image always matches the library.
#      Repository is mounted in /work, node_modules is a volume of the container (linux packages
#      never touch node_modules of the host).
#   3. Inside: npm ci, then /bin/bash playwright.sh with all arguments of this script.
#      BASE_URL points to the host: http://host.docker.internal:<PORT>
#
# Usage (from any directory, docker has to be running):
#   /bin/bash playwright-docker.sh                       # all tests, all browsers
#   /bin/bash playwright-docker.sh --project webkit      # arguments go to "playwright test"
#
# Report lands in the repository (playwright-report/, test-results/), the same as in a local run.
#

_SHELL="$(ps -p $$ -o comm=)"; # bash || sh || zsh
_SHELL="$(basename ${_SHELL//-/})"
case ${_SHELL} in
  zsh)
    _DIR="$( cd "$( dirname "${(%):-%x}" )" && pwd -P )"
    _0="$( basename "${(%):-%N}" )"
    _SCRIPT="${(%):-%N}"
    _BINARY="/bin/zsh"
    ;;
  sh)
    # be carefull this will not work when sourcing this file in sh shell
    # will though work when called /bin/sh my_script.sh from any shell
    _DIR="$( cd "$( dirname "${0}" )" && pwd -P )"
    _0="$( basename "${0}" )"
    _SCRIPT="${0}"
    _BINARY="/bin/sh"
    ;;
  *)
    _DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd -P )"
    _0="$( basename "${BASH_SOURCE[0]}" )"
    _SCRIPT="${BASH_SOURCE[0]}"
    _BINARY="/bin/bash"
    ;;
esac
_PWD="$(pwd)"

set -e

export PORT="${PORT:-4286}"

VERSION="$(NODE_OPTIONS="" node -p "require('${_DIR}/package.json').devDependencies['@playwright/test']")"

if [[ ! "${VERSION}" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "${0} error: @playwright/test in package.json has to be pinned to an exact version (it is the tag of the docker image), VERSION=>${VERSION}<"

  exit 1
fi

IMAGE="mcr.microsoft.com/playwright:v${VERSION}-noble"

SERVER_URL="http://localhost:${PORT}" source "${_DIR}/server-ensure.sh"

# colors and live output only when there is a terminal (none in github actions)
TTY=""
if [[ -t 1 ]]; then
  TTY="-t"
fi

cat <<EEE

  image:    ${IMAGE}
  BASE_URL: http://host.docker.internal:${PORT}

EEE

# --add-host ...:host-gateway   makes host.docker.internal work also on linux (github actions)
# --ipc=host                    recommended by playwright: chromium runs out of memory without it
# -v /work/node_modules         volume of the container laid over node_modules of the host
docker run --rm --init --ipc=host ${TTY} \
  --add-host=host.docker.internal:host-gateway \
  -v "${_DIR}:/work" \
  -v /work/node_modules \
  -w /work \
  -e "BASE_URL=http://host.docker.internal:${PORT}" \
  -e "PORT=${PORT}" \
  -e "CI=${CI:-}" \
  "${IMAGE}" \
  /bin/bash -c 'set -e; npm ci; /bin/bash playwright.sh "${@}"' -- "${@}"
