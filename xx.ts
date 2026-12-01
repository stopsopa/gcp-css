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
    [`server`]: {
      command: `
PORT="4286"
cat <<EEE
    http://localhost:\${PORT}
EEE

echo -e "\n      Press enter to continue\n"
read

TARGET="."

# detect python version and run one or another version
cd "\${TARGET}"
if python3 -c "import http.server" > /dev/null 2>&1; then
    echo -e "\nrunning: python3 -m http.server \${PORT}\n"
    python3 -m http.server \${PORT}
elif python -c "import http.server" > /dev/null 2>&1; then
    echo -e "\nrunning: python -m http.server \${PORT}\n"
    python -m http.server \${PORT}
elif python -c "import SimpleHTTPServer" > /dev/null 2>&1; then
    echo -e "\nrunning: python -m SimpleHTTPServer \${PORT}\n"
    python -m SimpleHTTPServer \${PORT}
else
    echo -e "\nPython http server module not found\n"
    exit 1
fi
`,
      description: `static http server of this directory (index.html) on http://localhost:4286`,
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
