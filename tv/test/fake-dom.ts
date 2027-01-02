/** Gezinme testlerinin kullandığı kadar DOM. Gerçek çizim Chromium 120'de sınanır. */
export class FakeElement {
  children: FakeElement[] = [];
  parent: FakeElement | undefined;
  className = "";
  hidden = false;
  inert = false;
  style: Record<string, string> = {};
  #text = "";

  get textContent(): string {
    return this.#text + this.children.map((child) => child.textContent).join("");
  }
  set textContent(value: string) {
    this.children = [];
    this.#text = value;
  }
  get classList() {
    const has = () => new Set(this.className.split(" ").filter(Boolean));
    return {
      toggle: (name: string, on: boolean) => {
        const names = has();
        if (on) names.add(name);
        else names.delete(name);
        this.className = [...names].join(" ");
      },
      contains: (name: string) => has().has(name),
    };
  }
  append(...nodes: FakeElement[]): void {
    for (const node of nodes) {
      node.remove();
      node.parent = this;
      this.children.push(node);
    }
  }
  remove(): void {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
    this.parent = undefined;
  }
  /** Görünen, odaktaki öğelerin metni. */
  focused(): string[] {
    if (this.hidden || this.inert) return [];
    return [...(this.classList.contains("odak") ? [this.textContent] : []), ...this.children.flatMap((child) => child.focused())];
  }
}

export const fakeDocument = { createElement: () => new FakeElement() };
