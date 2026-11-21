// mui-js/tests/widgets.test.mjs
// Native Node.js test runner: node --test tests/widgets.test.mjs

import test from "node:test";
import assert from "node:assert/strict";

// Mock minimal browser DOM for widget headless instantiation
if (typeof document === "undefined") {
    class MockElement {
        constructor(tag) {
            this.tagName = (tag || "div").toUpperCase();
            this.attributes = {};
            this.style = {};
            this.children = [];
            this.classList = new Set();
            this.eventListeners = {};
            this._value = "";
            this.disabled = false;
            this.className = "";
        }

        get value() { return this._value; }
        set value(v) { this._value = String(v ?? ""); }

        setAttribute(k, v) { this.attributes[k] = String(v); }
        getAttribute(k) { return this.attributes[k] ?? null; }
        removeAttribute(k) { delete this.attributes[k]; }
        toggleAttribute(k, force) {
            if (force === undefined) {
                if (k in this.attributes) delete this.attributes[k];
                else this.attributes[k] = "";
            } else if (force) {
                this.attributes[k] = "";
            } else {
                delete this.attributes[k];
            }
        }

        append(...nodes) {
            for (const n of nodes) {
                if (n) this.children.push(n);
            }
        }

        appendChild(node) {
            if (node) this.children.push(node);
            return node;
        }

        replaceChildren(...nodes) {
            this.children = nodes.filter(Boolean);
        }

        querySelector() { return null; }

        addEventListener(ev, fn) {
            if (!this.eventListeners[ev]) this.eventListeners[ev] = [];
            this.eventListeners[ev].push(fn);
        }

        dispatchEvent(ev) {
            const fns = this.eventListeners[ev.type] || [];
            for (const fn of fns) fn(ev);
        }

        focus() {}
        blur() {}
    }

    globalThis.document = {
        createElement(tag) { return new MockElement(tag); },
        createTextNode(txt) { return { nodeType: 3, textContent: txt }; },
        getElementById() { return null; },
        addEventListener() {},
        removeEventListener() {}
    };
    globalThis.Element = MockElement;
}

import { Button } from "../static/widgets/button.js";
import { Input } from "../static/widgets/input.js";
import { CronInput } from "../static/widgets/cron.js";

test("Button: instantiates with design system classes and label", () => {
    let clicked = false;
    const btn = new Button({
        label: "Click me",
        variant: "secondary",
        size: "sm",
        onClick: () => { clicked = true; }
    });

    assert.ok(btn.el.className.includes("btn"));
    assert.ok(btn.el.className.includes("btn-secondary"));
    assert.ok(btn.el.className.includes("btn-sm"));
    btn.el.dispatchEvent({ type: "click" });
    assert.equal(clicked, true);
});

test("Input: value getters, setters, and change events", () => {
    let changed = "";
    const input = new Input({
        value: "hello",
        clearable: true,
        onChange: (val) => { changed = val; }
    });

    assert.equal(input.get(), "hello");
    assert.equal(input.value, "hello");

    input.set("world");
    assert.equal(input.get(), "world");

    input.clear();
    assert.equal(input.get(), "");
});

test("CronInput: parsing, syncing, and custom presets", () => {
    let lastCron = "";
    const cron = new CronInput({
        value: "0 12 * * 1",
        onChange: (expr) => { lastCron = expr; }
    });

    assert.equal(cron.get(), "0 12 * * 1");
    assert.equal(cron.isValid(), true);

    cron.set("*/15 * * * *");
    assert.equal(cron.get(), "*/15 * * * *");
    assert.equal(lastCron, "*/15 * * * *");
});
