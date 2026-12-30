/**
 * Behaviour of every composite-select in the demo form of index.html (F-REGIONS, between F-TYPE and F-PASSWORD,
 * and the ones with buttons on their sides in INPUT-GROUPS).
 *
 * Why this file exists:
 *   composite-select is headless: it draws the field and the dropdown and reports what the user did,
 *   but it never changes its own state. Without the handlers below a click on an option does nothing.
 *   Here it is a multi-select: a pick toggles the item and the dropdown stays open.
 *
 * Why it is a separate, hand written .js file and not a part of index.ts:
 *   index.js is generated from index.ts by a transpiler which type-checks every .ts file. This file imports
 *   from a cdn url, which typescript can not resolve. It is not generated from anything: edit it directly.
 *
 * Not part of gcp-css (the library has no javascript). Skill: composite-select-vanilla,
 * demos: https://stopsopa.github.io/select-component/
 */

// registers <composite-select>
import "https://cdn.jsdelivr.net/npm/composite-select@latest/dist/esm/composite-select/composite-select.js";
import { togglePresenceOnTheList } from "https://cdn.jsdelivr.net/npm/composite-select@latest/dist/esm/composite-select/helpers.js";

const regions = [
  { id: 1, label: "us-central1 (Iowa)" },
  { id: 2, label: "us-east1 (South Carolina)" },
  { id: 3, label: "europe-west1 (Belgium)" },
  { id: 4, label: "europe-central2 (Warsaw)" },
  { id: 5, label: "asia-northeast1 (Tokyo)" },
];

// one composite-select of the page: each of them has its own selection, error and disabled state
function setup(el) {
  const mgr = el.getManager();

  // the one place which changes the selection: the field, and the marks in the list
  function select(list) {
    mgr.selected.setSelected(list);
    const ids = list.map((item) => item.id);
    // copies on purpose: the component writes "selected" into the objects it is given
    mgr.options.setOptions(regions.map((region) => ({ ...region, selected: ids.includes(region.id) })));
  }

  select([]);

  // multi-select: a pick toggles the item, the dropdown stays open
  mgr.options.getSubscriber().bind("onItemPick", (item) => {
    select(togglePresenceOnTheList(mgr.selected.getSelected(), item));
  });

  // the x of one item (the id is a string here)
  mgr.selected.getSubscriber().bind("onDelete", (id) => {
    select(mgr.selected.getSelected().filter((item) => String(item.id) !== id));
  });

  // the clear button
  mgr.selected.getSubscriber().bind("onClear", () => select([]));

  /* -------------------------------------------------------------
     Error and disabled state

     The texts under the field (.error, .helper-text) are plain gcp-css, in the wrapper around the component.
     The look of the component itself has its own api:
       mgr.selected.setError(true | false)        red field
       mgr.selected.setDisabled(true | false)     field can not be focused, so the dropdown never opens
     (the same as attributes: selected-error, selected-disabled)
     ------------------------------------------------------------- */
  // the element which gets data-error: input-group when the component has buttons on its sides, else its input-wrapper
  const wrapper = el.closest(".input-group") || el.closest(".input-wrapper");

  // error: one source of truth, data-error of the wrapper (set by "Toggle All Errors", or by any other code)
  function syncError() {
    mgr.selected.setError(wrapper.hasAttribute("data-error"));
  }

  const observer = new MutationObserver(syncError);
  observer.observe(wrapper, { attributes: true, attributeFilter: ["data-error"] });
  syncError();

  // disabled: there is no native control of ours to read it from, so follow the checkbox of the demo
  document.getElementById("toggle-all-disabled").addEventListener("change", (e) => {
    const disabled = e.target.checked;
    mgr.selected.setDisabled(disabled);
    mgr.options.setDisabled(disabled);
    if (disabled) {
      mgr.container.hide();
    }
  });
}

document.querySelectorAll("composite-select").forEach(setup);
