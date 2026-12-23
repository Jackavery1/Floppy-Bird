import { t } from '../../i18n.js';
import { CONTROL_DEFS } from './uiDomAccessibilityDefs.js';
import {
    blurHandlers,
    focusHandlers,
    getDocument,
    handlers,
    visibleControls,
} from './uiDomAccessibilityState.js';

/** @param {keyof typeof CONTROL_DEFS} key @param {() => void} handler */
export function bindAccessibilityAction(key, handler) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    handlers[def.id] = handler;
}

/** @param {keyof typeof CONTROL_DEFS} key @param {() => void} [onFocus] @param {() => void} [onBlur] */
export function bindAccessibilityFocus(key, onFocus, onBlur) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    if (onFocus) focusHandlers[def.id] = onFocus;
    else delete focusHandlers[def.id];
    if (onBlur) blurHandlers[def.id] = onBlur;
    else delete blurHandlers[def.id];
}

/**
 * Lie le même feedback visuel au focus clavier DOM et au survol Phaser.
 * @param {keyof typeof CONTROL_DEFS} key
 * @param {() => void} onActive
 * @param {() => void} onIdle
 */
export function bindUnifiedInteractiveFocus(key, onActive, onIdle) {
    bindAccessibilityFocus(key, onActive, onIdle);
    return {
        /** @param {{ on?: (event: string, fn: () => void) => void } | null | undefined} hit */
        attachHit(hit) {
            if (!hit?.on) return;
            hit.on('pointerover', onActive);
            hit.on('pointerout', onIdle);
        },
    };
}

/** @param {keyof typeof CONTROL_DEFS} key @param {boolean} visible */
export function setAccessibilityControlVisible(key, visible) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    if (visible) visibleControls.add(def.id);
    else visibleControls.delete(def.id);
    const doc = getDocument();
    if (!doc) return;
    const btn = doc.getElementById(def.id);
    if (btn) btn.hidden = !visible;
}

/** @param {keyof typeof CONTROL_DEFS} key @param {string} label */
export function setAccessibilityControlLabel(key, label) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    const doc = getDocument();
    if (!doc) return;
    const btn = doc.getElementById(def.id);
    if (btn?.setAttribute) btn.setAttribute('aria-label', label);
}

/** @param {keyof typeof CONTROL_DEFS} key @param {boolean} pressed */
export function setAccessibilityControlPressed(key, pressed) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    const doc = getDocument();
    if (!doc) return;
    const btn = doc.getElementById(def.id);
    if (btn?.setAttribute) btn.setAttribute('aria-pressed', pressed ? 'true' : 'false');
}

/** @param {keyof typeof CONTROL_DEFS} key @param {boolean} expanded */
export function setAccessibilityControlExpanded(key, expanded) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    const doc = getDocument();
    if (!doc) return;
    const btn = doc.getElementById(def.id);
    if (btn?.setAttribute) btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
}

/** @param {keyof typeof CONTROL_DEFS} key @param {boolean} disabled */
export function setAccessibilityControlDisabled(key, disabled) {
    const def = CONTROL_DEFS[key];
    if (!def) return;
    const doc = getDocument();
    if (!doc) return;
    const btn = doc.getElementById(def.id);
    if (!btn) return;
    if (disabled) {
        btn.setAttribute('aria-disabled', 'true');
        btn.setAttribute('aria-label', t('{label} (verrouillé)', { label: def.label }));
        btn.disabled = true;
        btn.tabIndex = -1;
    } else {
        btn.removeAttribute('aria-disabled');
        btn.setAttribute('aria-label', def.label);
        btn.disabled = false;
        btn.tabIndex = 0;
    }
}

/** @param {string} message @param {Document} [doc] */
export function announceAccessibility(message, doc = getDocument()) {
    if (!doc) return;
    const el = doc.getElementById('ui-announcer');
    if (!el) return;
    el.textContent = '';
    const apply = () => {
        el.textContent = message;
    };
    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(apply);
    } else {
        apply();
    }
}

/** @param {import('../core/ui.js').UI} ui */
export function syncOptionsTabAccessibility(ui) {
    if (!ui) return;
    const tab = ui._optionsActiveTab ?? 'preferences';
    setAccessibilityControlExpanded('menuOptionsTabControls', tab === 'controls');
    setAccessibilityControlExpanded('menuOptionsTabPreferences', tab === 'preferences');
}

/** Masque tous les boutons DOM overlay (pause menu, etc.). */
export function hideAllAccessibilityControls() {
    for (const key of Object.keys(CONTROL_DEFS)) {
        setAccessibilityControlVisible(/** @type {keyof typeof CONTROL_DEFS} */ (key), false);
    }
}
