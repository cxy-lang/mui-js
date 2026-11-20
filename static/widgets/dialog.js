// mui-js/static/widgets/dialog.js
import { h } from "../core.js";

function defaultCloseIcon() {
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

// Accessible, headless Modal Dialog on HTML <dialog>.
// Handles backdrop, Esc to close, focus trap, and close on backdrop click.
export class Dialog {
    constructor({ title = "", body, actions = [], closeIcon, className = "" } = {}) {
        const icon = closeIcon !== undefined ? closeIcon : defaultCloseIcon();
        this.closeBtn = icon !== null ? h("button", {
            type: "button",
            class: "ui-dialog-close btn-close",
            "aria-label": "Close",
            onclick: () => this.close(),
        }, icon) : null;

        const headerChildren = [h("strong", { class: "ui-dialog-title" }, title)];
        if (this.closeBtn) headerChildren.push(this.closeBtn);

        const header = h("header", { class: "ui-dialog-header" }, ...headerChildren);

        const footer = h("footer", { class: "ui-dialog-footer" }, ...actions);

        this.article = h("article", { class: "ui-dialog-content" }, header, body, footer);

        this.dialog = h("dialog", {
            class: `ui-dialog ${className}`.trim(),
            role: "dialog",
            "aria-modal": "true",
            onclick: (e) => {
                if (e.target === this.dialog) this.close();
            },
        }, this.article);

        this.dialog.addEventListener("close", () => this.dialog.remove());
        document.body.append(this.dialog);
    }

    open() {
        this.dialog.showModal();
        return this;
    }

    close() {
        this.dialog.close();
    }
}

// Simple Yes/No or Confirm/Cancel action in a dialog.
export function confirmAction({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false }) {
    return new Promise((resolve) => {
        let dialog;
        const okBtn = h("button", {
            type: "button",
            class: danger ? "btn btn-danger ui-btn ui-btn-danger" : "btn btn-primary ui-btn ui-btn-primary",
            onclick: () => {
                resolve(true);
                dialog.close();
            },
        }, confirmLabel);

        const cancelBtn = h("button", {
            type: "button",
            class: "btn btn-secondary ui-btn ui-btn-secondary",
            onclick: () => {
                resolve(false);
                dialog.close();
            },
        }, cancelLabel);

        const body = typeof message === "string" ? h("p", { class: "ui-dialog-message" }, message) : message;
        // Primary action first on the left, cancel button secondary next to it (Drone CI pattern)
        dialog = new Dialog({ title, body, actions: [okBtn, cancelBtn] });
        dialog.dialog.addEventListener("close", () => resolve(false));
        dialog.open();
    });
}

// Destructive confirmation dialog: button enables only when the user types the exact resource name.
export class ConfirmDelete {
    constructor({ title, message, confirmText, confirmLabel = "Delete", onConfirm }) {
        this.input = h("input", {
            type: "text",
            autocomplete: "off",
            spellcheck: "false",
            class: "mono",
            placeholder: confirmText,
        });
        this.error = h("p", { class: "field-error ui-field-error", role: "alert", hidden: true });
        this.button = h("button", {
            type: "button",
            class: "danger ui-btn-danger",
            disabled: true,
        }, confirmLabel);

        const cancel = h("button", {
            type: "button",
            class: "secondary ui-btn-secondary",
            onclick: () => this.dialog.close(),
        }, "Cancel");

        const body = h("div", { class: "ui-confirm-delete-body" },
            h("p", { class: "ui-dialog-message" }, message),
            h("label", { class: "ui-field" },
                h("span", {}, "Type ", h("strong", { class: "mono" }, confirmText), " to confirm:"),
                this.input
            ),
            this.error
        );

        this.dialog = new Dialog({ title, body, actions: [cancel, this.button] });

        this.input.addEventListener("input", () => {
            this.button.disabled = this.input.value !== confirmText;
        });

        this.button.addEventListener("click", async () => {
            this.button.disabled = true;
            this.button.setAttribute("aria-busy", "true");
            this.error.hidden = true;
            try {
                await onConfirm();
                this.dialog.close();
            } catch (e) {
                this.error.textContent = e.message;
                this.error.hidden = false;
                this.button.removeAttribute("aria-busy");
                this.button.disabled = this.input.value !== confirmText;
            }
        });
    }

    open() {
        this.dialog.open();
        this.input.focus();
        return this;
    }
}
