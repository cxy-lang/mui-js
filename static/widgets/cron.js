// mui-js/static/widgets/cron.js
import { h } from "../core.js";
import { Dropdown } from "./dropdown.js";

export const DEFAULT_CRON_PRESETS = [
    { value: "0 0 * * *", label: "Daily at midnight (00:00 UTC)" },
    { value: "0 6 * * *", label: "Daily at morning (06:00 UTC)" },
    { value: "0 12 * * *", label: "Daily at noon (12:00 UTC)" },
    { value: "0 * * * *", label: "Hourly (at minute :00)" },
    { value: "*/15 * * * *", label: "Every 15 minutes" },
    { value: "*/30 * * * *", label: "Every 30 minutes" },
    { value: "0 0 * * 1", label: "Weekly on Monday (00:00 UTC)" },
    { value: "0 0 1 * *", label: "Monthly on the 1st (00:00 UTC)" },
];

export const CRON_SEGMENT_LABELS = [
    "minute",
    "hour",
    "day",
    "month",
    "weekday",
];

// Accessible 5-part segmented Cron schedule editor with presets
export class CronInput {
    constructor({
        value = "0 0 * * *",
        presets = DEFAULT_CRON_PRESETS,
        showPresets = true,
        showLabels = true,
        helpText = "5-part UTC schedule: minute (0-59) • hour (0-23) • day (1-31) • month (1-12) • weekday (0-6)",
        labels = CRON_SEGMENT_LABELS,
        className = "",
        onChange = () => {},
    } = {}) {
        this.onChange = onChange;
        this.presets = presets;
        this.labels = labels;

        this.parts = this.#parseCron(value);

        this.inputs = this.parts.map((part, i) => {
            return h("input", {
                type: "text",
                class: "ui-cron-part-input mono",
                value: part,
                "aria-label": labels[i] || `Part ${i + 1}`,
                oninput: (e) => {
                    this.parts[i] = e.target.value.trim() || "*";
                    this.#sync(true);
                }
            });
        });

        const makeDot = () => h("span", { class: "ui-cron-sep-dot", "aria-hidden": "true" }, "•");
        const makeCol = (input, label) => h("div", { class: "ui-cron-col" },
            input,
            showLabels ? h("span", { class: "ui-cron-col-label" }, label) : null
        );

        this.segmentedRow = h("div", { class: "ui-cron-segmented" },
            makeCol(this.inputs[0], labels[0]),
            makeDot(),
            makeCol(this.inputs[1], labels[1]),
            makeDot(),
            makeCol(this.inputs[2], labels[2]),
            makeDot(),
            makeCol(this.inputs[3], labels[3]),
            makeDot(),
            makeCol(this.inputs[4], labels[4])
        );

        const elements = [];

        if (showPresets && presets && presets.length > 0) {
            const presetOptions = [
                ...presets,
                { value: "custom", label: "Custom schedule..." }
            ];
            const currentExpr = this.parts.join(" ");
            const matched = presets.find((p) => p.value === currentExpr);
            this.presetDropdown = new Dropdown({
                options: presetOptions,
                value: matched ? matched.value : "custom",
                className: "ui-cron-presets",
                onChange: (val) => {
                    if (val !== "custom") {
                        this.set(val);
                    }
                }
            });
            elements.push(this.presetDropdown.el);
        } else {
            this.presetDropdown = null;
        }

        elements.push(this.segmentedRow);

        if (helpText) {
            this.helpEl = h("p", { class: "ui-cron-help muted" }, helpText);
            elements.push(this.helpEl);
        }

        this.el = h("div", { class: `ui-cron-wrap ${className}`.trim() }, ...elements);
    }

    #parseCron(str) {
        const split = (str || "").trim().split(/\s+/);
        if (split.length === 5) return split;
        return ["0", "0", "*", "*", "*"];
    }

    #sync(fromInputs = false) {
        const expr = this.parts.join(" ");
        if (this.presetDropdown && fromInputs) {
            const matched = this.presets.find((p) => p.value === expr);
            this.presetDropdown.value = matched ? matched.value : "custom";
        }
        this.onChange(expr);
    }

    get value() {
        return this.parts.join(" ");
    }

    set value(expr) {
        this.set(expr);
    }

    get() {
        return this.value;
    }

    set(expr) {
        this.parts = this.#parseCron(expr);
        this.parts.forEach((p, i) => {
            if (this.inputs[i]) this.inputs[i].value = p;
        });
        if (this.presetDropdown) {
            const currentExpr = this.parts.join(" ");
            const matched = this.presets.find((p) => p.value === currentExpr);
            this.presetDropdown.value = matched ? matched.value : "custom";
        }
        this.onChange(this.value);
    }

    isValid() {
        return this.parts.length === 5 && this.parts.every((p) => p && p.trim().length > 0);
    }

    setDisabled(disabled) {
        this.inputs.forEach((inp) => { inp.disabled = !!disabled; });
        if (this.presetDropdown) this.presetDropdown.setDisabled(disabled);
    }
}
