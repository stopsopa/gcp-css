/**
 * keys - keyboard shortcuts declared in the DOM.
 *
 * An element says which shortcut triggers it: <button data-keybinding="save::mod+s|alt+5">.
 * After activate() the library tracks such elements (MutationObserver) and on keydown "clicks" the one
 * which should get the press. Importing this file does nothing by itself.
 *
 *   import { activate } from "./keys.js";
 *
 *   const deactivate = activate();   // every detected shortcut clicks its element
 *   deactivate();                    // stops everything
 *
 * Two parts:
 *   1. pure functions, no DOM: parseAttr, normaliseShortcut, eventToShortcut, pickTarget, formatShortcutValue,
 *      shortcutWithMod
 *      (unit tests: tests/keys.test.ts)
 *   2. thin DOM glue calling them: activate, formatShortcut (e2e tests: e2e/)
 *
 * No listener is ever bound to a tracked element. Listeners are only on the document (keydown, toggle) and on
 * tracked shadow roots (toggle: this event doesn't leave a shadow root).
 *
 * Design, format of the attribute, API and all decisions: PLAN.md
 */
/** name of the attribute by which elements declare their shortcut */
export declare const ATTRIBUTE = "data-keybinding";
/** elements which count as an open modal (PLAN.md 4.1) */
export declare const MODAL_SELECTOR = "dialog:modal, popover-modal:popover-open";
export type Platform = "mac" | "other";
export type ParsedAttr = {
    /** text before the first "::", trimmed. null when there is no "::" */
    prefix: string | null;
    /** normalised, "mod" not resolved yet: that depends on the platform */
    shortcuts: string[];
};
export type KeyEvent = {
    code: string;
    ctrlKey: boolean;
    altKey: boolean;
    shiftKey: boolean;
    metaKey: boolean;
};
export type DetectContext = {
    event: KeyboardEvent;
    /** the shortcut which matched, normalised */
    shortcut: string;
    /** all elements left after the modal filter, in order of registration */
    candidates: HTMLElement[];
};
export type ElementContext = {
    /** all shortcuts of the element, normalised */
    shortcuts: string[];
};
export type Action = "click" | "focus";
export type ActivateOptions = {
    /** shortcut pressed and element found. Returned string = action to execute, anything else = do nothing */
    onDetect?: (el: HTMLElement, prefix: string | null, attrValue: string, ctx: DetectContext) => Action | null | undefined | void;
    /** element with data-keybinding appeared in the DOM */
    onCreated?: (el: HTMLElement, prefix: string | null, attrValue: string, ctx: ElementContext) => void;
    /** element with data-keybinding left the DOM */
    onRemoved?: (el: HTMLElement, prefix: string | null, attrValue: string, ctx: ElementContext) => void;
    /** shadow roots which autoBindShadowDom can't find, or the only ones to track when it is off */
    roots?: ShadowRoot[];
    /**
     * Finds open shadow roots by itself: existing ones, added later, nested, of components defined later.
     * Not found: closed roots, and attachShadow() called on an element which is already on the page (the browser
     * reports it in no way) - use roots for them. Default true. false: only the document and roots are tracked,
     * nothing searches through added parts of the page.
     */
    autoBindShadowDom?: boolean;
    /** what counts as an open modal */
    modalSelector?: string;
};
/** all accepted symbols, in the order they are listed in error messages */
export declare const SYMBOLS: readonly string[];
/**
 * Value of the attribute -> prefix and shortcuts. Throws when it is not valid (PLAN.md 2.4).
 * on: description of the element for the error message, for example <button id="save">
 */
export declare function parseAttr(value: string, on?: string): ParsedAttr;
/** case, order of modifiers, whitespace, "mod" resolved for the platform */
export declare function normaliseShortcut(text: string, platform: Platform): string;
/**
 * The other direction: "shift+meta+s" on mac and "ctrl+shift+s" elsewhere -> "mod+shift+s". For tools which write
 * the attribute, like the generator on the homepage. Returned as it is when it can't be written with "mod":
 * no primary modifier, or ctrl and meta together.
 */
export declare function shortcutWithMod(shortcut: string, platform: Platform): string;
/** Pressed keys -> normalised shortcut. null: only modifiers, or a key which is not on the list of symbols */
export declare function eventToShortcut(event: KeyEvent): string | null;
/**
 * Which of the elements with the pressed shortcut gets the press (PLAN.md 4.1).
 * candidates: in order of registration. modals: open ones, the topmost is the last.
 * Returned candidates = everything left after the filters, target = the last of them.
 */
export declare function pickTarget<E, M>(candidates: E[], deps: {
    isActionable: (el: E) => boolean;
    modals: M[];
    isInside: (el: E, modal: M) => boolean;
}): {
    target: E | null;
    candidates: E[];
};
/** Value of the attribute -> text for humans: "⌘ S" on macOS, "Ctrl+S" elsewhere. Alternatives joined with "/" */
export declare function formatShortcutValue(value: string, platform: Platform): string;
/** platform of this browser. "other" where there is no navigator (server) */
export declare function detectPlatform(): Platform;
/** Shortcut of the element as text for humans, null when it has no data-keybinding. Works without activate() */
export declare function formatShortcut(el: Element): string | null;
/** starts the library, returns function which stops it (PLAN.md 4.5) */
export declare function activate(options?: ActivateOptions): () => void;
