#
# Static http server of the root of this repository (index.html, compare.html ...).
#
# Purpose:
#   One place which knows how the pages of this project are served. Used by:
#     - "xx server"            (a human looking at the pages)
#     - server-ensure.sh       (playwright.sh and playwright-docker.sh start it when nothing is running yet)
#   so the tests always look at the pages through exactly the same server as a human does.
#
#   Not interactive on purpose (no "press enter"): it has to work in the background and in github actions.
#   The process is replaced with python (exec), so the PID of this script is the PID of the server
#   and killing it stops the server.
#
# Usage (from any directory, it always serves the directory this file is in):
#   /bin/bash server.sh                # http://localhost:4286
#   PORT=8080 /bin/bash server.sh      # http://localhost:8080
#
# Listens on all interfaces: the docker container of playwright-docker.sh reaches it through host.docker.internal.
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

PORT="${PORT:-4286}"

cd "${_DIR}"

# detect python version and run one or another version
if python3 -c "import http.server" > /dev/null 2>&1; then
  echo "running: python3 -m http.server ${PORT}"
  exec python3 -m http.server "${PORT}"
elif python -c "import http.server" > /dev/null 2>&1; then
  echo "running: python -m http.server ${PORT}"
  exec python -m http.server "${PORT}"
elif python -c "import SimpleHTTPServer" > /dev/null 2>&1; then
  echo "running: python -m SimpleHTTPServer ${PORT}"
  exec python -m SimpleHTTPServer "${PORT}"
fi

echo "${0} error: python http server module not found (tried python3 and python), PORT=>${PORT}<"

exit 1
