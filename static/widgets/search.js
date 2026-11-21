// mui-js/static/widgets/search.js
import { h } from "../core.js";

function defaultCloseIcon() {
    if (typeof document === "undefined" || !document.createElementNS) return "✕";
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M18 6 6 18M6 6l12 12");
    svg.appendChild(path);
    return svg;
}

// Accessible, debounced Search & Filter Bar for server-side list queries.
export class SearchFilterBar {
    constructor({
        placeholder = "Search...",
        value = "",
        debounceMs = 250,
        icon = null,
        clearable = true,
        clearIcon = undefined,
        onChange = () => {},
        onClear = () => {},
        className = "",
    } = {}) {
        this.debounceMs = debounceMs;
        this.onChange = onChange;
        this.onClear = onClear;
        this.clearable = clearable;
        const resolvedClearIcon = clearIcon !== undefined ? clearIcon : defaultCloseIcon();
        this.clearIcon = resolvedClearIcon;
        this._timer = null;

        this.input = h("input", {
            type: "search",
            class: "ui-search-input",
            placeholder,
            value,
            autocomplete: "off",
            spellcheck: "false",
        });

        this.clearBtn = clearable
            ? h("button", {
                type: "button",
                class: "ui-search-clear-btn",
                "aria-label": "Clear search",
                hidden: !value,
                onclick: () => this.clear(),
            }, resolvedClearIcon)
            : null;

        const iconEl = icon ? h("span", { class: "ui-search-icon" }, icon) : null;
        const hasIcon = icon !== null && icon !== false;

        this.el = h("div", {
            class: `ui-search-wrap ${hasIcon ? "has-icon" : ""} ${className}`.trim(),
        },
            iconEl,
            this.input,
            this.clearBtn
        );

        this.input.addEventListener("input", () => {
            const val = this.input.value;
            if (this.clearBtn) {
                this.clearBtn.hidden = !val;
            }

            if (this._timer) clearTimeout(this._timer);
            this._timer = setTimeout(() => {
                this.onChange(val.trim());
            }, this.debounceMs);
        });

        this.input.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && this.input.value) {
                e.preventDefault();
                this.clear();
            }
        });
    }

    get value() {
        return this.input.value.trim();
    }

    set(val) {
        this.input.value = val;
        if (this.clearBtn) {
            this.clearBtn.hidden = !val;
        }
        this.onChange(val.trim());
    }

    clear() {
        this.input.value = "";
        if (this.clearBtn) {
            this.clearBtn.hidden = true;
        }
        this.input.focus();
        this.onClear();
        this.onChange("");
    }
}
