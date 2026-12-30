/**
 * =================
 * Transpiled with transpile.ts, see transpile.ignore
 * =================
 */
const WRAPPERS = ".layout-right :is(.input-wrapper, .input-group, .option-row, .button-group)";
const CONTROLS = ":is(input, select, textarea, button):not(composite-select *)";
const formEl = document.querySelector(".layout-right form");
const rangeEl = document.querySelector("#range");
document.body.addEventListener("change", (e) => {
  const el = e.target;
  const wrappers = document.querySelectorAll(WRAPPERS);
  if (el.id === "toggle-all-errors") {
    wrappers.forEach((w) => setError(w, el.checked));
    return;
  }
  if (el.id === "toggle-all-disabled") {
    wrappers.forEach((w) => {
      w.querySelectorAll(CONTROLS).forEach((control) => {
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
function setError(wrapper, on) {
  wrapper.toggleAttribute("data-error", on);
  wrapper.querySelectorAll(CONTROLS).forEach((control) => {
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
const realWidth = formEl.getBoundingClientRect().width;
function applyWidth() {
  const percent = parseInt(rangeEl.value, 10) / 100;
  formEl.style.width = Math.floor(realWidth * percent) + "px";
}
rangeEl.addEventListener("change", applyWidth);
rangeEl.addEventListener("input", applyWidth);
applyWidth();
document.body.addEventListener("input", (e) => {
  const t = e.target;
  if (t instanceof HTMLTextAreaElement) {
    t.style.height = "auto";
    t.style.height = t.scrollHeight + (t.offsetHeight - t.clientHeight) + "px";
  }
});
