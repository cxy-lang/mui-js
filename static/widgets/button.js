// mui-js/static/widgets/button.js
import { h } from "../core.js";

// Accessible, customizable Button component adhering to design system standards.
export class Button {
    constructor({
        label = "",
        icon = null,
        variant = "secondary", // "primary", "secondary", "danger", "ghost"
        size = "md",           // "sm", "md", "lg"
        type = "button",
        disabled = false,
        className = "",
        onClick = null,
        title = "",
        ariaLabel = "",
    } = {}) {
        this.variant = variant;
        this.size = size;
        this.onClick = onClick;

        const variantClass = variant ? `btn-${variant} ui-btn-${variant}` : "";
        const sizeClass = size && size !== "md" ? `btn-${size} ui-btn-${size}` : "";
        const cls = `btn ui-btn ${variantClass} ${sizeClass} ${className}`.trim().replace(/\s+/g, " ");

        const children = [];
        if (icon) {
            children.push(typeof icon === "string" ? h("span", { class: "ui-btn-icon", "aria-hidden": "true" }, icon) : icon);
        }
        if (label) {
            children.push(typeof label === "string" ? h("span", { class: "ui-btn-label" }, label) : label);
        }

        this.el = h("button", {
            type,
            class: cls,
            disabled: !!disabled,
            title: title || undefined,
            "aria-label": ariaLabel || (typeof label === "string" ? label : undefined),
            onclick: (e) => {
                if (this.onClick) this.onClick(e);
            }
        }, ...children);
    }

    setDisabled(disabled) {
        this.el.disabled = !!disabled;
    }

    setLabel(label) {
        const labelEl = this.el.querySelector(".ui-btn-label");
        if (labelEl) {
            labelEl.textContent = label;
        } else {
            this.el.append(h("span", { class: "ui-btn-label" }, label));
        }
    }
}
