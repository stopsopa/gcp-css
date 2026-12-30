/**
 * Script of the demo page index.html (see index.md for names of the sections: S-TOGGLES, S-SETERROR...).
 * The live html of the form is a separate file, shared with other pages: source-panel.js.
 *
 * This is the source. index.js right next to it is generated from this file
 * (transpile.sh + transpile.ignore) - don't edit index.js by hand.
 *
 * Loaded as native browser ES module: <script type="module" src="index.js"></script>
 * Module scripts run after the whole html is parsed, so all elements queried below already exist.
 *
 * None of this is needed to use gcp-css.css - the library has no javascript.
 */

// Makes this file a module for typescript. Without any import/export it is treated as a global script
// and its functions (setError()...) collide with functions of the same name in other *.ts files of the repo.
export {};

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const WRAPPERS = ".layout-right :is(.input-wrapper, .input-group, .option-row, .button-group)";
// :not(composite-select *): controls rendered inside the third party select are its own business,
// it is switched to error / disabled through its api (index-select.js)
const CONTROLS = ":is(input, select, textarea, button):not(composite-select *)";

const formEl = document.querySelector<HTMLFormElement>(".layout-right form")!;
const rangeEl = document.querySelector<HTMLInputElement>("#range")!;

/* -------------------------------------------------------------
   S-TOGGLES: checkboxes in the left column (C-ERRORS, C-DISABLED, C-HELPER)
   ------------------------------------------------------------- */
document.body.addEventListener("change", (e) => {
  const el = e.target as HTMLInputElement;
  const wrappers = document.querySelectorAll<HTMLElement>(WRAPPERS);

  if (el.id === "toggle-all-errors") {
    wrappers.forEach((w) => setError(w, el.checked));
    return;
  }

  if (el.id === "toggle-all-disabled") {
    wrappers.forEach((w) => {
      w.querySelectorAll<Control>(CONTROLS).forEach((control) => {
        control.disabled = el.checked;
      });
    });
    return;
  }

  if (el.id === "toggle-helper-all") {
    wrappers.forEach((w) => w.classList.toggle("hide-helper", el.checked));
    return;
  }
});

/* -------------------------------------------------------------
   S-SETERROR
   ------------------------------------------------------------- */
/**
 * Visual part is just data-error attribute on the wrapper - that's all css needs.
 *
 * The rest is for screen readers (see comment next to the first field in index.html):
 *   - aria-invalid="true" says "this field has an error"
 *   - error element id is added to aria-describedby only when error is visible
 * Relies on id convention: control "name" -> "name-helper" and "name-error"
 */
function setError(wrapper: HTMLElement, on: boolean) {
  wrapper.toggleAttribute("data-error", on);

  wrapper.querySelectorAll<Control>(CONTROLS).forEach((control) => {
    const ids = [control.id + "-helper"];
    if (on) {
      ids.push(control.id + "-error");
      control.setAttribute("aria-invalid", "true");
    } else {
      control.removeAttribute("aria-invalid");
    }
    const existing = ids.filter((id) => document.getElementById(id));
    if (existing.length) {
      control.setAttribute("aria-describedby", existing.join(" "));
    } else {
      control.removeAttribute("aria-describedby");
    }
  });
}

/* -------------------------------------------------------------
   S-WIDTH: range input (C-WIDTH) sets width of the form
   ------------------------------------------------------------- */
// width of the form from css, before we start changing it
const realWidth = formEl.getBoundingClientRect().width;

function applyWidth() {
  const percent = parseInt(rangeEl.value, 10) / 100;
  formEl.style.width = Math.floor(realWidth * percent) + "px";
}

rangeEl.addEventListener("change", applyWidth);
rangeEl.addEventListener("input", applyWidth);
applyWidth();

/* -------------------------------------------------------------
   S-AUTOGROW: textarea grows with its text
   ------------------------------------------------------------- */
document.body.addEventListener("input", (e) => {
  const t = e.target;
  if (t instanceof HTMLTextAreaElement) {
    t.style.height = "auto";
    // scrollHeight doesn't include border, offsetHeight - clientHeight is height of both borders
    t.style.height = t.scrollHeight + (t.offsetHeight - t.clientHeight) + "px";
  }
});
