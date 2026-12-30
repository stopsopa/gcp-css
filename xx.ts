// based on template: https://github.com/stopsopa/xx/blob/main/templates/xx.ts
// commands are listed by running "xx" in the root of this repository

type Command = {
  // required. Shell script, written to xx_generated.sh and executed with /bin/bash
  command: string;
  // default: name of the command. Shown under the menu for the selected row
  description?: string;
  // default: false = run straight away
  // true = ask "Run command?" first (XX_CONFIRM=false skips the question)
  confirm?: boolean;
  // default: false = executed with /bin/bash as a separate process
  // true = sourced in the current shell (cd, export, source venv/bin/activate stay after it ends)
  source?: boolean;
  // default: 0. Lower goes first: negative = top, positive = bottom
  // commands with the same order stay in the order of this file
  order?: number;
};

type Commands = Record<string, Command>;

type Ctx = {
  // arguments given after the name of the command: xx <name> [args]
  args: string[];
  // directory xx was called in
  cwd: string;
  // path of this file
  configPath: string;
};

export default (setup: Commands, ctx: Ctx): Commands => {
  return {
    [`dev`]: {
      command: `
PORT="4286"
cat <<EEE
    http://localhost:\${PORT}
EEE

echo -e "\n      Press enter to continue\n"
read

# the server itself lives in server.sh: the tests (xx test, xx test-ci) start exactly the same one
PORT="\${PORT}" /bin/bash server.sh
`,
      description: `static http server of this directory (index.html) on http://localhost:4286  [server.sh]`,
    },
    [`test`]: {
      command: `
cat <<EEE

    # all tests, all browsers (chromium, firefox, webkit)

    NODE_OPTIONS="" /bin/bash playwright.sh

    # all tests, all browsers, headed mode (browser windows visible)

    NODE_OPTIONS="" /bin/bash playwright.sh --headed

    # single file in debug mode (playwright inspector), one browser

    NODE_OPTIONS="" /bin/bash playwright.sh tests/position.spec.ts --project chromium --debug

EEE
`,
      description: `prints how to run playwright tests in browsers of this machine: all, all headed, single file in debug mode  [playwright.sh]`,
    },
    [`test-ci`]: {
      command: `
set -e
NODE_OPTIONS="" /bin/bash playwright-docker.sh "\${@}"
`,
      description: `playwright tests in docker, exactly as the github action does, args go to playwright  [playwright-docker.sh]`,
    },
    [`type`]: {
      command: `
set -e
NODE_OPTIONS="" ./node_modules/.bin/tsc --noEmit
`,
      description: `typescript: check types of gcp-css/*.ts, writes nothing (the same check as in github action)  [tsconfig.json]`,
    },
    [`transpile`]: {
      command: `
set -e
NODE_OPTIONS="" ./node_modules/.bin/tsc --noEmit
NODE_OPTIONS="" ./node_modules/.bin/esbuild gcp-css/*.ts --outdir=gcp-css --format=esm --target=es2022 --minify "\${@}"
`,
      description: `check types, then gcp-css/*.ts -> minified gcp-css/*.js (git-ignored), args go to esbuild, for example --watch  [tsconfig.json]`,
    },
    [`style:check`]: {
      command: `
set -e
NODE_OPTIONS="" ./node_modules/.bin/prettier --config prettier.config.cjs --check .
`,
      description: `prettier: fail if any file is not formatted (the same check as in github action)`,
      confirm: false,
    },
    [`style:fix`]: {
      command: `
set -e
NODE_OPTIONS="" ./node_modules/.bin/prettier --config prettier.config.cjs --write .
`,
      description: `prettier: format all files in place`,
      confirm: false,
    },
    [`style:list`]: {
      command: `
set -e
NODE_OPTIONS="" ./node_modules/.bin/prettier --config prettier.config.cjs --list-different .
`,
      description: `prettier: list files which are not formatted`,
      confirm: false,
    },

    ...setup,
  };
};
