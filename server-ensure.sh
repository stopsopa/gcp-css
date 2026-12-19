#
# Makes sure the server of this project (server.sh = "xx server") is answering. TO BE SOURCED, not executed.
#
# Purpose:
#   playwright.sh and playwright-docker.sh both need the pages served and both follow the same rule,
#   which lives here once:
#     1. SERVER_URL answers          -> use it, touch nothing (for example "xx server" running in another terminal)
#     2. SERVER_URL does not answer  -> start server.sh in the background, wait until it answers
#                                       and stop it when the calling script ends (EXIT trap).
#   Only the server started here is stopped, never one which was already running.
#
#   It is sourced because the trap has to belong to the calling script: the server must live as long as that script.
#
# Usage (in a script which has _DIR defined = directory of this file):
#   SERVER_URL="http://localhost:4286" PORT="4286" source "${_DIR}/server-ensure.sh"
#
# Input:
#   _DIR         directory with server.sh
#   SERVER_URL   address to check, has to be the address server.sh will listen on when started from here
#   PORT         port given to server.sh when it has to be started
#
# Needs node (fetch) for the check: curl is not guaranteed in every environment, node is (playwright needs it).
#

__server_answers() {
  NODE_OPTIONS="" node -e 'fetch(process.argv[1]).then((r) => process.exit(r.ok ? 0 : 1), () => process.exit(1));' "${1}" > /dev/null 2>&1
}

if __server_answers "${SERVER_URL}/compare.html"; then
  echo "server-ensure.sh: ${SERVER_URL} is answering, using it"
else
  echo "server-ensure.sh: ${SERVER_URL} is not answering, starting server.sh"

  PORT="${PORT}" /bin/bash "${_DIR}/server.sh" > /dev/null 2>&1 &

  __SERVER_PID="${!}"

  trap 'kill "${__SERVER_PID}" > /dev/null 2>&1' EXIT

  __SERVER_TRIES="0"

  until __server_answers "${SERVER_URL}/compare.html"; do
    __SERVER_TRIES="$((__SERVER_TRIES + 1))"

    if [[ "${__SERVER_TRIES}" -gt "50" ]]; then
      echo "${0} error: server.sh did not start answering in 10 seconds, SERVER_URL=>${SERVER_URL}< PORT=>${PORT}<"

      exit 1
    fi

    sleep 0.2
  done

  echo "server-ensure.sh: server.sh started, pid ${__SERVER_PID}"
fi
