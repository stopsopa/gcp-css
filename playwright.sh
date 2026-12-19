#
# Runs the playwright tests (tests/*.spec.ts) with the browsers of the environment it is called in.
#
# Purpose:
#   The only way the tests are started, everywhere:
#     - on this machine:          /bin/bash playwright.sh      ("xx test" prints the ready commands)
#     - in the docker container:  playwright-docker.sh         -> the same /bin/bash playwright.sh inside the container
#       ("xx test-ci" and the github action, job "test" in .github/workflows/pages.yml)
#   so there is no second copy of "how to run the tests" which could drift.
#
# Steps:
#   1. BASE_URL answers: use it. It does not: start server.sh (the same as "xx server") and stop it at the end.
#      See server-ensure.sh.
#   2. npx playwright test, with all arguments of this script.
#
# Usage (from any directory):
#   /bin/bash playwright.sh                          # all tests, all browsers of playwright.config.ts (now: chromium only)
#   /bin/bash playwright.sh --project chromium       # one browser
#   /bin/bash playwright.sh -g "level 1"             # tests with "level 1" in the title
#   /bin/bash playwright.sh --ui                     # interactive mode of playwright
#   BASE_URL=http://host.docker.internal:4286 /bin/bash playwright.sh    # pages served somewhere else (docker mode)
#
# First run on a machine needs the browsers: npx playwright install
# Report of the last run: npx playwright show-report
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
export BASE_URL="${BASE_URL:-http://localhost:${PORT}}"

cd "${_DIR}"

SERVER_URL="${BASE_URL}" source "${_DIR}/server-ensure.sh"

# NODE_OPTIONS="": a debugger attached through NODE_OPTIONS in the shell of the developer breaks the workers
NODE_OPTIONS="" npx playwright test "${@}"
