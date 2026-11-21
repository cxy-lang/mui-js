// mui-js/static/widgets/dialog.js
import { h } from "../core.js";
import { Button } from "./button.js";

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
export function confirmAction({ title, message, confirmLabel = "Confirm", cancelLabel = "Cancel", danger = false, onConfirm = null }) {
    return new Promise((resolve) => {
        let dialog;
        const okBtn = new Button({
            label: confirmLabel,
            variant: danger ? "danger" : "primary",
            onClick: async () => {
                if (onConfirm) {
                    okBtn.setDisabled(true);
                    try {
                        await onConfirm();
                    } finally {
                        okBtn.setDisabled(false);
                    }
                }
                resolve(true);
                dialog.close();
            },
        });

        const cancelBtn = new Button({
            label: cancelLabel,
            variant: "secondary",
            onClick: () => {
                resolve(false);
                dialog.close();
            },
        });

        const body = typeof message === "string" ? h("p", { class: "ui-dialog-message" }, message) : message;
        // Primary action first on the left, cancel button secondary next to it (Drone CI pattern)
        dialog = new Dialog({ title, body, actions: [okBtn.el, cancelBtn.el] });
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
        this.button = new Button({
            label: confirmLabel,
            variant: "danger",
            disabled: true,
        });

        const cancel = new Button({
            label: "Cancel",
            variant: "secondary",
            onClick: () => this.dialog.close(),
        });

        const body = h("div", { class: "ui-confirm-delete-body" },
            h("p", { class: "ui-dialog-message" }, message),
            h("label", { class: "ui-field" },
                h("span", {}, "Type ", h("strong", { class: "mono" }, confirmText), " to confirm:"),
                this.input
            ),
            this.error
        );

        this.dialog = new Dialog({ title, body, actions: [this.button.el, cancel.el] });

        this.input.addEventListener("input", () => {
            this.button.setDisabled(this.input.value !== confirmText);
        });

        this.button.el.addEventListener("click", async () => {
            this.button.setDisabled(true);
            this.button.el.setAttribute("aria-busy", "true");
            this.error.hidden = true;
            try {
                await onConfirm();
                this.dialog.close();
            } catch (err) {
                this.error.textContent = (err && err.message) || String(err);
                this.error.hidden = false;
                this.button.setDisabled(false);
                this.button.el.removeAttribute("aria-busy");
            }
        });
    }

    open() {
        this.dialog.open();
        this.input.focus();
        return this;
    }
}
