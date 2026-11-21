// mui-js/static/widgets/tags.js
import { h } from "../core.js";

function defaultRemoveIcon() {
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

// Accessible, headless Tag Input: turns Enter or comma keystrokes into removable chips.
export class TagInput {
    constructor({
        tags = [],
        suggestions = [],
        placeholder = "type a tag, Enter",
        onChange = () => {},
        maxLength = 64,
        noun = "tag",
        label = "Add tag",
        removeIcon = null,
        className = "",
    } = {}) {
        this.tags = [];
        this.suggestions = suggestions;
        this.onChange = onChange;
        this.maxLength = maxLength;
        this.noun = noun;
        this.removeIcon = removeIcon || defaultRemoveIcon();
        this.activeSuggestion = -1;
        this.filteredSuggestions = [];

        this.input = h("input", {
            type: "text",
            placeholder,
            autocomplete: "off",
            spellcheck: "false",
            class: "mono ui-tag-text-input",
            "aria-label": label,
        });

        this.chips = h("span", { class: "tag-chips ui-tag-chips" });
        this.note = h("small", { class: "field-note ui-field-note", hidden: true });

        this.suggestList = h("div", {
            class: "suggest-list ui-suggest-dropdown ui-tag-suggestions",
            role: "listbox",
            hidden: true,
        });

        const row = h("div", { class: "tag-row ui-tag-row" }, this.chips, this.input);
        this.el = h("div", {
            class: `tag-input ui-tag-input ${className}`.trim(),
            style: { position: "relative" }
        },
            row,
            this.note,
            this.suggestList
        );

        for (const t of tags) this.#push(t);

        this.input.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") {
                if (!this.suggestList.hidden && this.filteredSuggestions.length > 0) {
                    e.preventDefault();
                    this.activeSuggestion = (this.activeSuggestion + 1) % this.filteredSuggestions.length;
                    this.#renderSuggestions();
                } else {
                    this.#showSuggestions();
                }
            } else if (e.key === "ArrowUp") {
                if (!this.suggestList.hidden && this.filteredSuggestions.length > 0) {
                    e.preventDefault();
                    this.activeSuggestion = (this.activeSuggestion - 1 + this.filteredSuggestions.length) % this.filteredSuggestions.length;
                    this.#renderSuggestions();
                }
            } else if (e.key === "Enter" || e.key === ",") {
                e.preventDefault();
                if (!this.suggestList.hidden && this.activeSuggestion >= 0 && this.filteredSuggestions[this.activeSuggestion]) {
                    this.#acceptSuggestion(this.filteredSuggestions[this.activeSuggestion]);
                } else {
                    this.commit();
                }
            } else if (e.key === "Escape") {
                this.#hideSuggestions();
            } else if (e.key === "Backspace" && !this.input.value && this.tags.length > 0) {
                this.remove(this.tags[this.tags.length - 1]);
            }
        });

        this.input.addEventListener("input", () => {
            if (this.note.textContent) this.setNote("");
            this.#showSuggestions();
        });

        this.input.addEventListener("focus", () => this.#showSuggestions());
        this.input.addEventListener("blur", () => {
            setTimeout(() => {
                this.commit();
                this.#hideSuggestions();
            }, 150);
        });

        this.suggestList.addEventListener("mousedown", (e) => e.preventDefault());
    }

    setNote(text, isError = false) {
        this.note.textContent = text || "";
        this.note.className = isError ? "field-note ui-field-note field-error" : "field-note ui-field-note";
        this.note.hidden = !text;
    }

    #showSuggestions() {
        if (!this.suggestions || this.suggestions.length === 0) return;
        const q = this.input.value.trim().toLowerCase();
        this.filteredSuggestions = this.suggestions.filter((s) =>
            !this.tags.includes(s) && (!q || s.toLowerCase().includes(q))
        );

        this.activeSuggestion = -1;
        if (this.filteredSuggestions.length === 0) {
            this.#hideSuggestions();
            return;
        }

        this.#renderSuggestions();
        this.suggestList.hidden = false;
    }

    #renderSuggestions() {
        this.suggestList.replaceChildren(...this.filteredSuggestions.map((s, idx) => {
            const isActive = idx === this.activeSuggestion;
            return h("div", {
                class: `suggest-item ui-suggest-item ${isActive ? "active" : ""}`.trim(),
                role: "option",
                onclick: () => this.#acceptSuggestion(s),
            }, s);
        }));
    }

    #acceptSuggestion(tag) {
        this.input.value = "";
        this.setNote("");
        this.#hideSuggestions();
        if (!this.tags.includes(tag)) {
            this.#push(tag);
            this.onChange(this.tags);
        }
        this.input.focus();
    }

    #hideSuggestions() {
        this.suggestList.hidden = true;
        this.activeSuggestion = -1;
    }

    #push(tag) {
        this.tags.push(tag);
        const icon = typeof this.removeIcon === "function" ? this.removeIcon() : (this.removeIcon ? this.removeIcon.cloneNode(true) : "×");
        const chip = h("span", { class: "tag-chip mono ui-tag-chip", "data-tag": tag },
            tag,
            h("button", {
                type: "button",
                class: "tag-x ui-tag-remove",
                "aria-label": `Remove ${tag}`,
                onclick: () => this.remove(tag),
            }, icon)
        );
        this.chips.append(chip);
    }

    // Moves the typed text into a chip; returns false (with a note) if it is rejected.
    commit() {
        const text = this.input.value.replace(/,/g, "").trim();
        this.input.value = "";
        if (!text) return true;
        if (text.length > this.maxLength) {
            const article = /^[aeiou]/i.test(this.noun) ? "An" : "A";
            this.setNote(`${article} ${this.noun} is at most ${this.maxLength} characters.`, true);
            return false;
        }
        if (this.tags.includes(text)) {
            this.setNote(`"${text}" is already added.`, true);
            return false;
        }
        this.setNote("");
        this.#push(text);
        this.onChange(this.tags);
        return true;
    }

    remove(tag) {
        this.tags = this.tags.filter((t) => t !== tag);
        for (const chip of this.chips.querySelectorAll(".tag-chip")) {
            if (chip.dataset.tag === tag) chip.remove();
        }
        this.onChange(this.tags);
    }

    set(tags) {
        this.tags = [];
        this.chips.replaceChildren();
        for (const t of tags) this.#push(t);
    }

    focus() {
        this.input.focus();
    }
}
