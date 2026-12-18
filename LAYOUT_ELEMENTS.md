# Layout elements of `index.html`

Names of every UI element of the demo page, drawn as ASCII graphs.

The names are the same as in `index.md` (which stays the source of truth for the tables and the rules). This file adds the pictures and names the smaller parts that `index.md` does not draw.

## 1. Whole page

```
+- PAGE (body.layout.bg) -----------------------------------------------------------------+
|                                                                                         |
|  TITLE  "gcp-css: GCP style forms"                                                      |
|                                                                                         |
|  +- COLUMNS (.layout-columns) -------------------------------------------------------+  |
|  |                                                                                   |  |
|  |  +- CONTROLS ---+   +- RIGHT (.layout-right) ---------------------------------+   |  |
|  |  | .layout-left |   |                                                         |   |  |
|  |  |  (sticky)    |   |  +- FORM --------------+ F  +- SOURCE ---------------+  |   |  |
|  |  |              |   |  | form.gcp-css        | O  | .source-panel (sticky) |  |   |  |
|  |  |  C-WIDTH     |   |  |                     | R  |                        |  |   |  |
|  |  |  C-ERRORS    |   |  |  fields, headings,  | M  |  SOURCE-TOOLBAR        |  |   |  |
|  |  |  C-DISABLED  |   |  |  text, buttons      | -  |  SOURCE-CODE           |  |   |  |
|  |  |  C-HELPER    |   |  |                     | E  |                        |  |   |  |
|  |  |              |   |  |  (scrolls with      | D  |  (takes the rest of    |  |   |  |
|  |  |              |   |  |   the page)         | G  |   the row)             |  |   |  |
|  |  +--------------+   |  +---------------------+ E  +------------------------+  |   |  |
|  |                     +---------------------------------------------------------+   |  |
|  +-----------------------------------------------------------------------------------+  |
|                                                                                         |
|  +- IMPORT-BOX (pre.import-box) -----------------------------------------------------+  |
|  |  link to gcp-css.css + <link rel="stylesheet" ...> line to copy                   |  |
|  +-----------------------------------------------------------------------------------+  |
|  \  "Fork me on GitHub"                                                                 |
|   \  RIBBON (fixed to the bottom left corner of the window)                             |
+-----------------------------------------------------------------------------------------+
```

| Name         | Element                      | What it is                                                            |
| ------------ | ---------------------------- | --------------------------------------------------------------------- |
| `PAGE`       | `body.layout.bg`             | Whole page.                                                           |
| `RIBBON`     | `<github-ribbon>`            | "Fork me on GitHub" corner ribbon, bottom left. Hidden in print.      |
| `TITLE`      | first `<h2>` in `.inside`    | Page heading.                                                         |
| `COLUMNS`    | `.layout-columns`            | Flex row: `CONTROLS` + `RIGHT`.                                       |
| `CONTROLS`   | `.layout-left`               | Left panel with the demo switches. Sticky.                            |
| `RIGHT`      | `.layout-right`              | Flex row: `FORM` + `SOURCE`.                                          |
| `FORM`       | `.layout-right form.gcp-css` | Central panel. The demo form, the only part styled by the library.    |
| `FORM-EDGE`  | `border-right` of `FORM`     | Gray vertical line between `FORM` and `SOURCE`. Moves with `C-WIDTH`. |
| `SOURCE`     | `.source-panel`              | Right panel. Live HTML preview of `FORM`. Sticky.                     |
| `IMPORT-BOX` | `pre.import-box`             | Plain `<pre>` box under the columns.                                  |

## 2. `CONTROLS`: left panel

```
+- CONTROLS (.layout-left) ---------+
|                                   |
|  C-WIDTH-HEADING   "Form Width"   |
|  C-WIDTH                          |
|  |-----------------------O-----|  |     #range, 1..100, default 80
|                                   |
|  C-GLOBAL-HEADING "Global Controls"
|                                   |
|  C-ERRORS                         |
|  [ ] Toggle All Errors            |     #toggle-all-errors
|                                   |
|  C-DISABLED                       |
|  [ ] Toggle All Disabled          |     #toggle-all-disabled
|                                   |
|  C-HELPER                         |
|  [ ] Hide All Helper Text         |     #toggle-helper-all
|                                   |
+-----------------------------------+
```

| Name               | Element                   | What it does                                                                        |
| ------------------ | ------------------------- | ----------------------------------------------------------------------------------- |
| `C-WIDTH-HEADING`  | first `.section-heading`  | Label "Form Width".                                                                 |
| `C-WIDTH`          | `#range`                  | Slider. Width of `FORM` = 1-100% of its initial 800px. `SOURCE` gets the rest.      |
| `C-GLOBAL-HEADING` | second `.section-heading` | Label "Global Controls".                                                            |
| `C-ERRORS`         | `#toggle-all-errors`      | Checkbox. Every wrapper in `FORM` goes into the error state.                        |
| `C-DISABLED`       | `#toggle-all-disabled`    | Checkbox. Every control inside the wrappers gets `disabled`. `BUTTONS` not touched. |
| `C-HELPER`         | `#toggle-helper-all`      | Checkbox. Every wrapper gets the class `hide-helper`.                               |

Each checkbox row is `.controls` > `label.error-toggle` > `input` + `<b>` (the visible text).

What each control changes, and where it shows up:

```
 CONTROLS                    FORM                                  SOURCE-CODE

 C-WIDTH    --S-WIDTH-->     style="width: ..px" on <form>         (not printed)

 C-ERRORS   --S-TOGGLES-->   data-error on every wrapper           data-error
            + S-SETERROR     aria-invalid="true" on controls       aria-invalid="true"
                             error id in aria-describedby          aria-describedby="x-helper x-error"

 C-DISABLED --S-TOGGLES-->   disabled on every control             disabled

 C-HELPER   --S-TOGGLES-->   class hide-helper on every wrapper    class="... hide-helper"
```

## 3. `FORM`: central panel

```
+- FORM (form.gcp-css) ----------------------------------+
|                                                        |
|  F-NAME                                                |
|  +- Project Name * ---------------------------------+  |   text input
|  |                                                  |  |
|  +--------------------------------------------------+  |
|  (!) This field is required                            |
|  Enter a valid GCP admin email                         |
|                                                        |
|  F-EMAIL                                               |
|  +- User Email -------------------------------------+  |   email input
|  +--------------------------------------------------+  |
|  (!) error / helper                                    |
|                                                        |
|  F-ADMIN                                               |
|  +- Admin Email ------------------------------------+  |   email input, helper only
|  +--------------------------------------------------+  |
|  helper                                                |
|                                                        |
|  NOTE                                                  |
|  | (i) Note                                            |   <alert-box type="note">
|  | Highlights information that users should ...        |
|                                                        |
|  F-TYPE                                                |
|  +- Resource Type --------------------------------v-+  |   select
|  +--------------------------------------------------+  |
|  (!) error / helper                                    |
|                                                        |
|  F-PASSWORD                                            |
|  +- Password * -------------------------------------+  |   password input
|  +--------------------------------------------------+  |
|  (!) error / helper                                    |
|                                                        |
|  H-DESC   "Description section"                        |   h2
|                                                        |
|  F-DESC                                                |
|  +- Description ------------------------------------+  |   textarea (auto-grows)
|  |                                                  |  |
|  |                                                 /|  |
|  +--------------------------------------------------+  |
|  (!) error / helper                                    |
|                                                        |
|  H-CHECK  "Checkbox section"                           |   h2
|                                                        |
|  TEXT     Lorem ipsum ... quod ... external link [^]   |   p with 2 links
|                                                        |
|  F-AGREE                                               |
|  [ ]  I agree to the terms and conditions              |   checkbox
|       Please ensure you have read the policies.        |
|       (!) You must check this box to continue.         |
|                                                        |
|  H-RADIO  "Radio section"                              |   h2
|                                                        |
|  F-PLAN                                                |
|  (o)  Standard Plan                                    |   radio group
|       Basic compute resources and standard storage.    |
|  ( )  Advanced Plan                                    |
|       High-performance resources for ...               |
|       (!) This plan is currently unavailable ...       |
|                                                        |
|  BUTTONS                                               |
|  [Submit] [Cancel] [Link button] [Secondary link]      |
|  [External ^] [Disabled link]                          |
|                                                        |
+--------------------------------------------------------+
```

| Name         | Element                           | Kind                   |
| ------------ | --------------------------------- | ---------------------- |
| `F-NAME`     | `#name-wrapper`                   | text input             |
| `F-EMAIL`    | `#email-wrapper`                  | email input            |
| `F-ADMIN`    | `#addremove-wrapper`              | email input, no error  |
| `NOTE`       | `<alert-box type="note">`         | external web component |
| `F-TYPE`     | `#type-wrapper`                   | select                 |
| `F-PASSWORD` | `#password-wrapper`               | password input         |
| `H-DESC`     | `<h2>` "Description section"      | heading                |
| `F-DESC`     | `#desc-wrapper`                   | textarea               |
| `H-CHECK`    | `<h2>` "Checkbox section"         | heading                |
| `TEXT`       | `<p>` after `H-CHECK`             | paragraph with links   |
| `F-AGREE`    | `#agree-wrapper`                  | checkbox               |
| `H-RADIO`    | `<h2>` "Radio section"            | heading                |
| `F-PLAN`     | `#radio-wrapper`                  | radio group            |
| `BUTTONS`    | inputs and `a.gcp-css` at the end | buttons                |

`BUTTONS`, one by one:

| Name            | Element                         | Look                     |
| --------------- | ------------------------------- | ------------------------ |
| `B-SUBMIT`      | `input[type=submit]`            | primary                  |
| `B-CANCEL`      | `input[type=button].secondary`  | secondary                |
| `B-LINK`        | `a.gcp-css`                     | link as primary button   |
| `B-LINK-SECOND` | `a.gcp-css.secondary`           | link as secondary button |
| `B-LINK-EXT`    | `a.gcp-css[target=_blank]`      | primary with `link-icon` |
| `B-LINK-OFF`    | `a.gcp-css[aria-disabled=true]` | disabled                 |

### Parts of one field

Text field (`.input-wrapper`), shown in the error state:

```
           label (floating, sits on the ring)
              |
  +- Project Name * -------------------------------+  <-- ring
  |  my-project|                                 v |  <-- control        arrow (select only)
  +------------------------------------------------+
  (!) This field is required                          <-- error   (only in the error state)
  Enter a valid GCP admin email                       <-- helper  (hidden by C-HELPER)
```

Checkbox / radio (`.checkbox-wrapper`, `.radio-wrapper`):

```
  box --> [x]  I agree to the terms and conditions    <-- label
               Please ensure you have read ...        <-- helper
               (!) You must check this box ...        <-- error
```

| Name        | Meaning                                     |
| ----------- | ------------------------------------------- |
| `control`   | the `input` / `textarea` / `select`         |
| `label`     | the `<label>`                               |
| `ring`      | border of the field, 2px when focused       |
| `arrow`     | the triangle of a select                    |
| `box`       | square of a checkbox, circle of a radio     |
| `error`     | `.error` element                            |
| `helper`    | `.helper-text` element                      |
| `link-icon` | new-tab icon after a `target="_blank"` link |

Use as "`F-TYPE` arrow", "`F-AGREE` box", "`F-NAME` error".

## 4. `SOURCE`: the preview panel

```
+- SOURCE (.source-panel) ----------------------------------------------+
|                                                                       |
|  SOURCE-TOOLBAR                                                       |
|  SOURCE-TITLE        SOURCE-HINT                         SOURCE-COPY  |
|  HTML of the form    live - follows the state of ...     [copy all]   |
|                                                                       |
|  +- SOURCE-CODE (pre#source) --------------------------------------+  |
|  | <form autocomplete="on" class="gcp-css">                        |^ |
|  |   <!-- Field 1 -->                           <-- SRC-COMMENT    || |
|  |   <div class="input-wrapper" id="name-wrapper">                 || |
|  |     <!-- ACCESSIBILITY ... -->                                  || |
|  | ################################################################|| |
|  | #   <input                                   <-- SRC-HOVER     #|| |
|  | #     type="text"                                (yellow, the  #|| |
|  | #     id="name"                                   element under#|| |
|  | #     ...                                         the mouse)   #|| |
|  | #     value="my-project"                     <-- SRC-STATE     #|| |
|  | #   />                                                         #|| |
|  | ################################################################|| |
|  |     <label for="name">Project Name *</label> <-- SRC-EL         || |
|  |     ^^^^^^^^^^^^^^^^^^               ^^^^^^^^                   || |
|  |     SRC-TAG (blue)                   SRC-TAG                    || |
|  |     ...                                                         |v |
|  +-----------------------------------------------------------------+  |
+-----------------------------------------------------------------------+
```

| Name             | Element / class               | What it is                                                                                                                  |
| ---------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `SOURCE-TOOLBAR` | `.source-toolbar`             | Row above the code.                                                                                                         |
| `SOURCE-TITLE`   | `<b>` in the toolbar          | "HTML of the form".                                                                                                         |
| `SOURCE-HINT`    | `.source-hint`                | Gray one-line explanation.                                                                                                  |
| `SOURCE-COPY`    | `#source-copy`                | "copy all" button. Shows "copied" for 1.5 s.                                                                                |
| `SOURCE-CODE`    | `pre#source`                  | The printed HTML. Scrolls on its own, max height = viewport - 60px.                                                         |
| `SRC-EL`         | `span.src-el`                 | One printed element of `FORM` (open tag + content + close tag). Nested like the real DOM.                                   |
| `SRC-TAG`        | `span.src-tag`                | Open or close tag, blue.                                                                                                    |
| `SRC-COMMENT`    | `span.src-comment`            | HTML comment, gray.                                                                                                         |
| `SRC-HOVER`      | `.src-hover` on one `SRC-EL`  | Yellow highlight of the element currently under the mouse in `FORM`.                                                        |
| `SRC-STATE`      | (no class, part of `SRC-TAG`) | Attribute that is not in the file, printed from the live state: `value`, `checked`, `selected`, `disabled`, `data-error`... |

## 5. Preview mechanism

`SOURCE-CODE` is never typed by hand. The script prints the real `FORM` element into it, and keeps a map from each form element to its printed span.

```
                          FORM (real DOM)                         SOURCE-CODE (pre#source)
                    +----------------------+                    +--------------------------+
                    |  <div input-wrapper> | ---- LINK-MAP ---> | SRC-EL                   |
                    |    <input>           | ---- LINK-MAP ---> |   SRC-EL                 |
                    |    <label>           | ---- LINK-MAP ---> |   SRC-EL                 |
                    +----------------------+                    +--------------------------+
                       |        |       |                                   ^        ^
                       |        |       |                                   |        |
   user types,         |        |       |  mouse moves                      |        |
   selects, checks     |        |       |  over FORM                        |        |
        |              |        |       |      |                            |        |
        v              |        |       |      v                            |        |
   input / change / <--+        |       +--> mouseover / mouseleave         |        |
   reset events                 |                  |                        |        |
        |                       |                  v                        |        |
        |      CONTROLS set     |             S-HOVER                       |        |
        |      attributes       |             highlight()                   |        |
        |           |           |               - find SRC-EL in LINK-MAP   |        |
        |           v           |               - add .src-hover  ----------+--------+
        |      MutationObserver<+               - scroll SOURCE-CODE        |   SRC-HOVER
        |      (ignores style)                    (the <pre> only)          |
        |           |                                                       |
        v           v                                                       |
      S-LIVE  scheduleRender()                                              |
        |     max one print per animation frame                             |
        v                                                                   |
      S-RENDER  renderSource()                                              |
        - clear SOURCE-CODE and LINK-MAP                                    |
        - walk FORM, print every node  -------------------------------------+
        - fill LINK-MAP again
        - restore scroll position, then S-HOVER puts SRC-HOVER back
```

| Name         | Code in `index.ts`                                                             | Role in the mechanism                                                                         |
| ------------ | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- |
| `LINK-MAP`   | `elementToSource` (`Map<Element, HTMLSpanElement>`)                            | Form element -> its `SRC-EL`. Rebuilt on every print.                                         |
| `S-RENDER`   | `renderSource()`, `render()`, `renderInline()`, `openTag()`, `attributes()`    | Prints `FORM` into `SOURCE-CODE`.                                                             |
| `S-LIVE`     | `scheduleRender()`, `input` / `change` / `reset` listeners, `MutationObserver` | Decides when to print again.                                                                  |
| `S-HOVER`    | `highlight()`, `mouseover` / `mouseleave` listeners on `FORM`                  | Moves `SRC-HOVER`. Remembers the hovered form element, so the highlight survives a new print. |
| `S-COPY`     | click listener on `#source-copy`                                               | Copies the whole text of `SOURCE-CODE`.                                                       |
| `S-TOGGLES`  | `change` listener on `document.body`                                           | Handles `C-ERRORS`, `C-DISABLED`, `C-HELPER`.                                                 |
| `S-SETERROR` | `setError(wrapper, on)`                                                        | `data-error` + `aria-invalid` + `aria-describedby`.                                           |
| `S-WIDTH`    | `applyWidth()`, listeners on `#range`                                          | `C-WIDTH` -> width of `FORM`.                                                                 |
| `S-AUTOGROW` | `input` listener on `document.body`                                            | `F-DESC` textarea grows with its text.                                                        |

Two triggers, because state lives in two places:

- typing, selecting, checking change DOM **properties** (`value`, `checked`, `selected`): only the `input` / `change` / `reset` events tell about them,
- `CONTROLS` change **attributes** (`data-error`, `disabled`, `class`, `aria-*`): caught by the `MutationObserver`.

Printing rules of `S-RENDER` (`RENDER-RULES`):

| Rule              | Result in `SOURCE-CODE`                                               |
| ----------------- | --------------------------------------------------------------------- |
| long tag          | more than 90 characters and 2+ attributes: one attribute per line     |
| inline elements   | text with `a`, `b`, `span`... stays in one line                       |
| empty attribute   | printed as the bare name (`checked`, `data-error`)                    |
| `&nbsp;`          | printed as the entity, not as the invisible character                 |
| state attributes  | `SRC-STATE`: added at the end of the tag when not present in the file |
| textarea          | current text printed as it is, between the tags                       |
| comments          | printed, re-indented                                                  |
| `style`           | never printed (width from `C-WIDTH`, height from `S-AUTOGROW`)        |
| `type="password"` | value never printed                                                   |

Hover, step by step:

```
 mouse over F-NAME control
        |
        v
 e.target = <input id="name">        not in LINK-MAP? -> go up to the closest printed parent
        |
        v
 same element as before? -> nothing to do
        |
        v
 remove SRC-HOVER from the old SRC-EL, add it to the new one
        |
        v
 SRC-EL outside of the visible part of SOURCE-CODE? -> scroll the <pre>, centered
                                                       (the page itself never scrolls)

 mouse leaves FORM -> SRC-HOVER removed
```
