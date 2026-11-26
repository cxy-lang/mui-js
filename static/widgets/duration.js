// mui-js/static/widgets/duration.js
import { h } from "../core.js";
import { Dropdown } from "./dropdown.js";

const DEFAULT_MULTIPLIERS = {
    seconds: 1,
    minutes: 60,
    hours: 3600,
    days: 86400,
    weeks: 604800,
    months: 2592000,
    years: 31536000
};

const UNIT_LABELS = {
    seconds: "Seconds",
    minutes: "Minutes",
    hours: "Hours",
    days: "Days",
    weeks: "Weeks",
    months: "Months",
    years: "Years"
};

// Accessible, headless Duration Input: combines quantity input with unit picker.
export class DurationInput {
    constructor({
        value = 30,
        unit = "days",
        allowNever = true,
        units = ["hours", "days", "weeks", "months", "years"],
        onChange = () => {},
        className = ""
    } = {}) {
        this.onChange = onChange;
        this._unit = unit;

        const options = units.map((u) => ({
            value: u,
            label: UNIT_LABELS[u] || u
        }));

        if (allowNever) {
            options.push({ value: "never", label: "Never (No Expiration)" });
        }

        this.input = h("input", {
            type: "number",
            min: "1",
            value: String(value),
            class: "ui-input ui-duration-value mono",
            style: "width: 100px; flex: 0 0 100px;",
            disabled: unit === "never" ? true : null
        });

        this.dropdown = new Dropdown({
            options,
            value: unit,
            onChange: (val) => {
                this._unit = val;
                const isNever = val === "never";
                this.input.disabled = isNever;
                this.input.style.opacity = isNever ? "0.4" : "1";
                this.onChange(this.seconds, { value: this.value, unit: this._unit });
            }
        });

        this.input.addEventListener("input", () => {
            this.onChange(this.seconds, { value: this.value, unit: this._unit });
        });

        this.el = h("div", {
            class: `ui-duration-input ${className}`.trim(),
            style: "display: flex; gap: 0.5rem; align-items: center; width: 100%;"
        },
            this.input,
            h("div", { style: "flex: 1 1 auto; min-width: 0;" }, this.dropdown.el)
        );
    }

    get value() {
        return parseInt(this.input.value, 10) || 0;
    }

    set value(val) {
        this.input.value = String(val);
    }

    get unit() {
        return this._unit;
    }

    set unit(u) {
        this._unit = u;
        this.dropdown.value = u;
        const isNever = u === "never";
        this.input.disabled = isNever;
        this.input.style.opacity = isNever ? "0.4" : "1";
    }

    get seconds() {
        if (this._unit === "never") return null;
        const mult = DEFAULT_MULTIPLIERS[this._unit] || 86400;
        return this.value * mult;
    }
}

// Accessible form field wrapping DurationInput with label, hint, and error state.
export class DurationField {
    constructor({
        label = "Duration",
        hint = "",
        value = 30,
        unit = "days",
        allowNever = true,
        units = ["hours", "days", "weeks", "months", "years"],
        required = false,
        onChange = () => {},
        className = ""
    } = {}) {
        this.hint = hint;
        this.durationInput = new DurationInput({
            value,
            unit,
            allowNever,
            units,
            onChange: (secs, detail) => {
                this.clearError();
                onChange(secs, detail);
            }
        });

        this.labelSpan = label
            ? h("span", { class: "field-label ui-field-label" },
                label,
                required ? h("span", { class: "req required-mark" }, " *") : null
            )
            : null;

        this.note = h("small", { class: "field-note ui-field-note text-xs text-secondary" }, hint);

        const children = [];
        if (this.labelSpan) children.push(this.labelSpan);
        children.push(this.durationInput.el);
        children.push(this.note);

        this.el = h("div", {
            class: `ui-field project-form-group ui-duration-field ${className}`.trim()
        }, ...children);
    }

    get seconds() {
        return this.durationInput.seconds;
    }

    get value() {
        return this.durationInput.value;
    }

    get unit() {
        return this.durationInput.unit;
    }

    setError(message) {
        this.el.classList.toggle("has-error", !!message);
        this.el.setAttribute("data-invalid", message ? "true" : "false");
        this.durationInput.input.setAttribute("aria-invalid", message ? "true" : "false");
        this.note.textContent = message || this.hint;
        this.note.classList.toggle("field-error", !!message);
        if (message) {
            this.durationInput.input.focus();
        }
    }

    clearError() {
        this.setError(null);
    }
}
