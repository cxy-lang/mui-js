// mui-js/static/widgets/input.js
import { h } from "../core.js";

// Accessible, customizable Input component with prefix, suffix, and clearable support.
export class Input {
    constructor({
        type = "text",
        value = "",
        placeholder = "",
        disabled = false,
        readonly = false,
        required = false,
        autoFocus = false,
        mono = false,
        size = "md", // "sm", "md", "lg"
        name = "",
        id = "",
        className = "",
        prefix = null,
        suffix = null,
        clearable = false,
        error = "",
        onChange = null,
        onInput = null,
        onKeyDown = null,
        onFocus = null,
        onBlur = null,
        onClear = null,
    } = {}) {
        this.onChange = onChange;
        this.onInput = onInput;
        this.onKeyDown = onKeyDown;
        this.onFocus = onFocus;
        this.onBlur = onBlur;
        this.onClear = onClear;

        this.input = h("input", {
            type,
            name: name || undefined,
            id: id || undefined,
            value: value !== null && value !== undefined ? String(value) : "",
            placeholder,
            disabled: !!disabled,
            readonly: !!readonly,
            required: !!required,
            autofocus: !!autoFocus,
            class: `ui-input ${mono ? "mono" : ""}`.trim(),
            autocomplete: "off",
            spellcheck: "false",
        });

        this.clearBtn = clearable
            ? h("button", {
                type: "button",
                class: "ui-input-clear-btn",
                "aria-label": "Clear input",
                title: "Clear",
                style: { display: this.input.value ? "inline-flex" : "none" },
                onclick: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.clear();
                    this.input.focus();
                }
            }, "×")
            : null;

        this.prefixEl = prefix
            ? h("span", { class: "ui-input-prefix", "aria-hidden": "true" }, prefix)
            : null;

        this.suffixEl = suffix
            ? h("span", { class: "ui-input-suffix", "aria-hidden": "true" }, suffix)
            : null;

        const sizeCls = size && size !== "md" ? `size-${size}` : "";
        const wrapCls = `ui-input-wrap ${sizeCls} ${className}`.trim();

        const children = [];
        if (this.prefixEl) children.push(this.prefixEl);
        children.push(this.input);
        if (this.clearBtn) children.push(this.clearBtn);
        if (this.suffixEl) children.push(this.suffixEl);

        this.el = h("div", {
            class: wrapCls,
            "data-invalid": !!error ? "true" : undefined,
        }, ...children);

        this.input.addEventListener("input", (e) => {
            if (this.clearBtn) {
                this.clearBtn.style.display = this.input.value ? "inline-flex" : "none";
            }
            if (this.onInput) this.onInput(this.input.value, e);
        });

        this.input.addEventListener("change", (e) => {
            if (this.onChange) this.onChange(this.input.value, e);
        });

        if (this.onKeyDown) {
            this.input.addEventListener("keydown", (e) => this.onKeyDown(e));
        }
        if (this.onFocus) {
            this.input.addEventListener("focus", (e) => this.onFocus(e));
        }
        if (this.onBlur) {
            this.input.addEventListener("blur", (e) => this.onBlur(e));
        }
    }

    get value() {
        return this.input.value;
    }

    set value(val) {
        this.input.value = val !== null && val !== undefined ? String(val) : "";
        if (this.clearBtn) {
            this.clearBtn.style.display = this.input.value ? "inline-flex" : "none";
        }
    }

    get() {
        return this.value;
    }

    set(val) {
        this.value = val;
    }

    clear() {
        this.input.value = "";
        if (this.clearBtn) {
            this.clearBtn.style.display = "none";
        }
        if (this.onClear) this.onClear();
        if (this.onInput) this.onInput("");
        if (this.onChange) this.onChange("");
    }

    focus() {
        this.input.focus();
    }

    blur() {
        this.input.blur();
    }

    setDisabled(disabled) {
        this.input.disabled = !!disabled;
        this.el.toggleAttribute("data-disabled", !!disabled);
    }

    setError(error) {
        if (error) {
            this.el.setAttribute("data-invalid", "true");
        } else {
            this.el.removeAttribute("data-invalid");
        }
    }
}
